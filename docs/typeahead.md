# Typeahead

`src/client/components/typeahead/` holds a reusable combobox (ARIA APG, list autocomplete) built from the daisyUI `dropdown`,
`input` and `menu`. It has two modes:

- **Local:** it filters the `items` it is given. The Dashboard's "Assigned to" filter uses it.
- **Lazy:** the consumer loads the data. The component makes no request. It tells the consumer what the user did through
  callbacks, shows a loading state, and renders what the consumer passes back. The Typeahead page
  (`?component=typeahead`, listed right after Dropdown) shows it, with demos that read the instance's `db_image` table.

## Why

The Dashboard's assignee filter was a one-off component (`AssigneeTypeahead.tsx`) that could only filter a list held in memory.
Most ServiceNow pickers search a table, so the combobox needed lazy loading, debounced search and infinite scroll. The
component must not own the request: the consumer chooses the table, the query and the error handling.

### Constraints found along the way

- **No new dependency.** The project rules ask before adding one, so there is no data-fetching or virtualization library.
- **Inferred loading.** The request is the consumer's, so the component cannot know when it ends. It treats a new `items`
  array as the answer. A request that fails would then never end, so `lazy.loading` can override the inferred state.
- **Stale answers.** The user keeps typing while a request is in flight. Each callback gets an `AbortSignal`, and a newer
  keystroke, a new request or closing the popover aborts it, so the consumer can cancel the fetch or drop the answer.
- **Debounce and inline callbacks.** react-bootstrap-typeahead documents that a new `onSearch` function on each render
  cancels its debounce. Here the debounce reads the latest callback from a ref, so inline arrow props are safe.
- **IntersectionObserver reports changes only.** When a page arrives and the end of the list is still visible (a short page,
  or a tall panel), the observer would never fire again. React Aria re-observes its load-more sentinel for the same reason.
  `useScrollEnd` recreates the observer whenever the item count changes.
- **Appending must keep the DOM.** MUI's Autocomplete has reports of the list jumping to the top when options are appended.
  Rows use stable keys (`getKey`), so React keeps every existing node, and the scroll position and the active option stay.

### Alternatives considered

| Library | Pattern | Used here |
|---|---|---|
| react-bootstrap-typeahead `AsyncTypeahead` | Consumer owns the request: `onSearch`, `isLoading`, `delay` | Callback-only API with a debounce prop |
| react-select-async-paginate | `loadOptions(search, loaded, { page })` returning `hasMore` | Page contract: `page` and `totalPages` |
| React Aria `ComboBox` | `loadingState` (`loading` and `loadingMore`), `onLoadMore`, a sentinel, an `AbortSignal` per load | Two loading states, the sentinel, abort signals |
| MUI Autocomplete, Headless UI v2, TanStack Virtual | Virtualize 1,000 to 100,000+ options | Not used (see below) |

**Virtualization is out of scope.** Pages arrive 20 at a time, and memoized rows make an append cost the new rows only. A
virtual list also conflicts with `aria-activedescendant`, which needs the active option in the DOM. Revisit it, with
`@tanstack/react-virtual` (a new dependency, so ask first), if a consumer keeps more than about 1,000 rows loaded.

## How

### Files

| File | Responsibility |
|---|---|
| `components/typeahead/types.ts` | The public props: `TypeaheadProps<T>` (single or multiple mode), `TypeaheadLazy`, `TypeaheadPagination`, `TypeaheadRequest` |
| `components/typeahead/Typeahead.tsx` | The combobox: open state, the active option, the keyboard, the panel states, wiring to the hooks |
| `components/typeahead/TypeaheadOption.tsx` | One memoized `<li role="option">` with the match highlight |
| `components/typeahead/TypeaheadBadges.tsx` | The closed field's picks in multiple mode: the removable badges, the `+N` button that shows them all, and the focus after a removal |
| `components/typeahead/match.ts` | The local filter rule and the highlight split |
| `components/typeahead/useDebouncedCallback.ts` | The debounce, with cancel and unmount cleanup |
| `components/typeahead/useRequestState.ts` | The pending request, inferred `loading`/`loadingMore`, the `AbortController` |
| `components/typeahead/useScrollEnd.ts` | The `IntersectionObserver` on the last row |
| `pages/components/TypeaheadPage.tsx` | The showcase page: six lazy demos, each with a request log |
| `pages/components/typeahead/imageTable.ts` | The search demos' data source: `db_image` through the Table API |
| `pages/components/typeahead/wait.ts` | An abortable delay, for the empty and slow demos |

### The props

```ts
<Typeahead<T>
    label listLabel toggleLabel placeholder?      // visible label, listbox name, chevron name
    value onValueChange                           // the input text, controlled (in multiple mode, only the search text)
    items getKey getLabel                         // the options
    multiple?: false, onSelect?                   // single mode: a pick calls onValueChange(getLabel(item)) then onSelect
    multiple: true, selected, onSelectedChange    // multiple mode: the picks (a readonly array); onSelectedChange gets a new array
    lazy?={{                                      // set = lazy mode
        onSearch({ search, signal })              // typing stopped for debounceMs
        onPopoverOpened({ search, signal })       // opened by focus, the chevron or the arrow keys (not by typing)
        debounceMs?                               // default 500 (DEFAULT_DEBOUNCE_MS)
        loading?                                  // overrides the inferred state, e.g. false after a failure
        pagination?: { page, totalPages, onScrollEnd({ search, page, signal }) }  // page = the next page
    }}
/>
```

`onScrollEnd` only exists inside `pagination`, whose `page` and `totalPages` are required, so TypeScript stops a consumer from
turning on infinite scroll without them. In single mode an option is selected when its label equals `value`. In multiple
mode it is selected when its key is in `selected`; keys are compared, never labels, because image names repeat.

### The filter is not the value

The Typeahead keeps the text the user typed (its filter) apart from `value`, the field's text. While the user types, they
are the same and the filter is the search. After a pick, or when the page sets `value` (a prefilled field, a reset), they
differ, and the search is empty: the list browses every item, with the selected one checked when it is in the list. Typing
again makes the typed text the filter. Before this, `value` was the filter too, so opening a field that held a selected or
prefilled name searched for that name, and the list showed only the selected item. The rule is in `Typeahead.tsx`
(`search`), and it covers `onPopoverOpened`, `onScrollEnd` and the local filter alike.

The rule compares the typed text with `value`, so a consumer must store the text from `onValueChange` unchanged. One that
trims or uppercases it would make typed text read as set by the page: in local mode the list would stop filtering, and in
lazy mode the highlight, reopening and the next page would use an empty search while `onSearch` still gets the typed text.

Text the user types that equals an item's name stays a filter: in lazy mode reopening searches for it and the list narrows
to that item, while in local mode `matchItems` lists every item for text that is exactly one label.

### The lazy flows

1. **Search.** A keystroke calls `onValueChange`, opens the popover, aborts the request in flight, and shows "Searching…" at once.
   When typing stops for `debounceMs` (500 by default), `onSearch` gets the text and a new signal. The consumer answers with a
   new `items` array: the list shows it, or "No matches" when it is empty.
2. **Open.** Opening by focus, the chevron or the arrow keys calls `onPopoverOpened` with the filter (the typed text, or
   empty after a pick or a value the page set), and shows "Searching…" until `items` changes. Opening by typing goes through
   the debounce instead, so a keystroke never sends two requests. A chevron click on an unfocused field opens once: the focus
   handler and the click handler share a ref.
3. **Close.** Blur, Escape and a pick close the popover, cancel the debounce and abort the request in flight. Reopening asks
   again through `onPopoverOpened`.
4. **Pages.** While `page < totalPages`, the list ends with a "Loading more…" row. When it comes within 64px of the bottom of
   the panel, `onScrollEnd` gets `page + 1`. The consumer appends that page to `items` (a new array) and updates `page`. Only
   one page request runs at a time; a new search starts again at page 1 (the consumer resets `page`). ArrowDown on the last
   loaded option does not wrap while pages remain; scrolling it into view loads the next page.
5. **Failure.** The consumer passes `lazy.loading={false}` after a failed request and shows its own error. The loading rows go
   away, and nothing loads more pages on its own (no "Loading more…" row, no retry loop) until the next search or open. The
   consumer clears the flag when it starts the next request (the demo does it in each request and on typing), so that
   request shows its loading state again.

### Loading state

`useRequestState` records `{ kind, snapshot: items }` when a request starts. During render, `loading` is "a search or open
request is pending and `items` is still the snapshot", and `loadingMore` is the same for a page request. The rows show
`loading loading-spinner loading-sm`. While searching, the panel shows "Searching…" instead of the listbox, so
`aria-expanded` is false and `aria-controls` points at nothing. While loading more, the listbox has `aria-busy="true"`. The
live region says "Searching", "N results" or "No matches".

### Rendering only what changed

`TypeaheadOption` is wrapped in `memo`, and its props are primitives: `id`, `index`, `label`, `highlight`, `active`,
`selected`. It takes no callbacks: one `onMouseDown` on the `<ul>` finds the row through `data-index`. Appending a page of 20
renders 20 rows, and moving the active option renders the two rows involved. The active row's item gets `menu-focus`, so it
has the same colour as the mouse hover.

### Long labels

A label wider than the dropdown wraps onto more lines; the panel never scrolls sideways. Each row is a flex item, and a
flex item never shrinks below its min-content width, which for a name with no space or hyphen (a file name such as
`long_image_name.png`, or an ID) is the whole name. On the instance, two such names made the 240px panel 392px wide and
scroll sideways. The label span has `wrap-anywhere`: `overflow-wrap: anywhere` counts a break inside a word when the
browser works out the min-content width, so the label can shrink, and it breaks inside a word only where no space or
hyphen fits. `min-w-0` is not needed for this, and the row's gap comes from daisyUI's `.menu` item style. The check mark has `shrink-0`, or the label squeezes it
(it fell to 7px in the test). `aria-label` keeps the whole name for screen readers.

| Rejected | Why |
|---|---|
| `break-all` | Breaks every word mid-word, even when a space or hyphen would do |
| `wrap-break-word` (`overflow-wrap: break-word`) | Does not lower the min-content width, so the row still grows and the panel still scrolls |
| `truncate` | Hides the end of the name |
| `hyphens-auto` | Needs a language dictionary, and does not hyphenate file names or IDs |
| `overflow-x-hidden` on the panel | Hides the overflow instead of wrapping it |

### The demos

The page has six demos, each a lazy Typeahead with its own request log (`open "…"`, `search "…"`, `page N "…"`):

| Demo | Section id | Source | Shows |
|---|---|---|---|
| Lazy search | `lazy-search` | `db_image`, page 1 only | debounce (500 ms), Searching, results, and the failure path |
| Paged search | `paged-search` | `db_image`, pages of 20 | `debounceMs={250}` and `onScrollEnd` |
| Empty search state | `empty-search` | no rows, answered after 300 ms; no request | "No matches" for every open and search |
| Loading state | `slow-search` | waits 5 s, then `db_image` | "Searching…" for at least 5 s; a keystroke or closing the list aborts the wait |
| Preselected value | `preselected-value` | `db_image`, page 1 only | a field that starts filled: `10on.png` (an out-of-box image); opening lists every image, not just that one |
| Multiple selection | `multiple-selection` | `db_image`, pages of 20, `debounceMs={250}`, starts with nothing selected | picks toggle and stay in the list; the closed field shows two badges and `+N` |

The slow demo waits first and reads `db_image` after, so a cancelled wait sends no request at all. Both delays use
`wait(ms, signal)`, which rejects with an `AbortError` on abort, as `fetch` does, so the demo's existing abort handling
covers it.

The preselected demo only starts its text state at `10on.png`; `value` is the field's text, so that is all a preselected
value takes. Nothing calls back when the page renders: the first request is `onPopoverOpened` with `search: ""` when the
list opens (see "The filter is not the value"), so the list shows the first page of images, and `10on.png` is checked when it
is among them.

### The db_image source

`imageTable.ts` calls `GET /api/now/table/db_image` with `sysparm_query=nameLIKE<text>^ORDERBYname^ORDERBYsys_id` (names
repeat in `db_image`, so `sys_id` breaks ties and offset pages never overlap or skip a row), `sysparm_fields=sys_id,name`,
`sysparm_limit` and `sysparm_offset`, and reads `X-Total-Count` for `totalPages`. A `^` in the text is dropped, because it would
add encoded-query conditions. On an instance it sends `X-UserToken: window.g_ck`, the SDK's documented pattern for UI pages. The
dev server's proxy authenticates on its own and has no `g_ck`. Every user can read `db_image`. The page logs each callback
(`open "…"`, `search "…"`, `page N "…"`) next to its demo.

### Multiple selection

**Why.** Some pickers take several values, such as the images in a list or the people on a task. The field is still a
search box, so the picks cannot be its text. They are kept beside it and shown in the field as badges, and the search text
stays free for the next search.

**How it works.**

- **Picks are matched by key.** A pick is found by `getKey`, never by its label, because image names repeat in `db_image`:
  two images called `10on.png` are two items. Single mode still matches by label.
- **A click or Enter toggles the row, and the list stays open.** The search text, the scroll position, the active row and any
  request in flight are left alone, so several picks in a row need no reopening.
- **A pick keeps the search.** In single mode a pick replaces the field's text, so the search becomes empty. In multiple mode the
  text is only the search, so it stays the filter for the next page and for more picks.
- **Closing clears the search, not the picks.** Blur, Escape and the chevron empty the search text, so the next open lists
  everything again. Escape with the list already closed does nothing to the picks.
- **A selected row is tinted and checked where it is.** The tint only shows on a row that is not active, so the active row
  keeps its own colour. The row does not move to the top.
- **The closed field is one line.** It shows the first two picks as removable badges and `+N` for the rest. Open, it shows
  an `N selected` badge with a clear button, then the search input. With nothing picked the field looks like single mode.
  The field is wider (`sm:w-96`) so two badges and `+N` fit.
- **Focus stays where the user put it.** Removing a badge from the keyboard moves focus to the remove button at the same
  place, or to the last one, and to the input when no badge is left. That does not open the list. A mouse removal opens
  nothing and leaves the focus where it is, unless the focused
  button goes away with it. Clearing keeps the list open and focuses the input. Escape on the clear button closes the list
  and focuses the input without reopening it. A mouse press anywhere in the field except its buttons focuses the input and
  opens the list.
- **A pick puts focus in the input.** A mouse pick can deselect the last item while the clear button has focus. The button
  goes away with its focus, and then neither Escape nor a click outside would close the list.
- **The popover closes only when focus leaves the whole control (both modes).** The panel has `tabIndex={-1}`, because
  Chromium makes a scroll container a tab stop, and Tab would otherwise stop on the panel with the list open. Shift+Tab from the input reaches the clear button with the
  list still open.
- **Screen readers hear the picks.** The listbox is multi-selectable, the input is described by the names of all the picks,
  and the live region says `3 selected, 20 results` when open and `3 selected` when closed.
- **Local mode.** Text that is exactly one label still filters the list, so a full name narrows it to that item. No page uses local
  multiple mode yet; `scripts/test-typeahead-match.mjs` (part of `pnpm test`) covers the rule.

- **`+N` shows every pick.** Only two badges fit on the closed line, so `+N` is a button that expands the field: all the badges
  wrap onto more lines, each with its remove button, and the list stays closed. The field grows only on request, and past about
  five lines (`max-h-40`) the badges scroll. Expanded badges are as wide as the field allows, so long names can be told apart.
  Focus moves to the first badge revealed, and a held Enter is ignored, so it does not go on to remove picks. "Show less" and
  Escape collapse the field and focus `+N`; opening the list, or being down to two picks, collapses it too. Leaving the field
  does not: it would shrink between the mouse press and its release, and a click on a button below it would miss. A press
  between the badges does nothing, so a missed remove button does not open the list.

**Rejected options.**

| Option | Why not |
|---|---|
| Selected items grouped at the top of the list (List A) | The list's order would change on each open, and the group takes the first rows, which pushes the results down. In place, a row is always where its name sorts |
| Filled dark rows for the picks, the same as the active row | Heavy with many picks, and a pick then looks like the row the keyboard is on |
| All badges always wrapping onto more lines | The field's height changes with every pick, so the form below it jumps. With `+N` it changes only when the user asks |
| `+N` as plain text, with the hidden picks removed from the list | The user has to search for each pick again to remove it |
| `+N` opening a second popover | Two popups on one field, in the same place as the list |
| A count in the field with the badges below it | The badges take most of the space, and the picks push the content under them down |
| Measuring each badge to fit as many as possible | Needs a `ResizeObserver` to know the widths. Shrinking the badges (a truncated label, a maximum width, and `shrink`, because daisyUI's `.badge` sets `flex-shrink: 0`) is enough, so nothing is measured |

**The demo starts empty.** The `sys_id` values differ on each instance, so a preset selection would match nothing on
another instance. The user picks the images, and the demo shows what the picks look like.

## Verify

```sh
pnpm typecheck && pnpm test
pnpm build && pnpm check:css        # check:css requires .menu-focus, .loading-sm, .wrap-anywhere and .not-hover:bg-base-200
pnpm e2e typeahead.spec.ts dashboard.spec.ts
```

`e2e/typeahead.spec.ts` stubs `db_image` with `page.route` (120 fixed names), holds each response until the test calls
`release()`, and runs the debounce on Playwright's clock, so the results do not depend on the instance's data. It covers the
debounce (500 ms and 250 ms), the loading and "No matches" states, aborts, the `loading` override (a failed search, a failed
page, and reopening after a failure), `onPopoverOpened`, cancel
on close, appending pages (same DOM nodes, same scroll position, exactly 20 row renders), the last page, a sentinel that stays
visible, no wrap while pages remain, a new search starting at page 1, and long names (no sideways overflow at 1280px and
375px, the check mark keeping its 16px, a two-line active row fully in view), the empty demo (No matches, no request),
the slow demo (Searching until 5 s have passed, and a keystroke restarting the wait), the preselected demo (its text
before any request, and opening it listing every image), and the filter apart from the value (after a pick, reopening lists
every image with the pick checked, and the next page keeps the empty search). `e2e/dashboard.spec.ts` checks that moving the
active option renders one row, then two.

The multiple selection tests cover toggling with the list open, the picks kept across a search, a new page and a close, rows with
the same name, the badges and `+N` on one line, focus after a removal, the clear button, Escape, one row rendered per toggle, long
names at 375px, a press on the field, `+N` (expand, remove, collapse), and Tab leaving a list that scrolls (in both modes). `playground/e2e/typeahead.spec.ts` picks and removes images against the playground's mock.
