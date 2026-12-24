# Showcase app shell

The shell is the frame every component page sits in: the Employee Slate rail (see [showcase-shell.md](showcase-shell.md)),
a persisted theme switcher, `?component=<slug>` routing, and a home page. It is built only from daisyUI classes and Tailwind utilities,
so the component pages only add registry entries. The CSS comes from the Tailwind build (see `tailwind-daisyui-integration.md`).
The page card is the only scroll container, so the page does not scroll sideways at any width.
- Demos must fit a 375px screen. Inherently wide demos (many buttons, a full navbar, a megamenu bar) sit in an `overflow-x-auto` wrapper so the page itself never scrolls horizontally.

## Why

- **One UI page, many views.** A ServiceNow UI Page is one URL. Each component view needs its own URL, so the
  page state lives in the query string (`?component=<slug>`). The SDK UI page guide ("URL Generation and Navigation",
  `node_modules/@servicenow/sdk/docs/guides/ui-page-guide.md`) requires query strings and forbids hash routes (`#...`),
  because hash routes break in the Polaris iframe.
- **No router dependency.** The URL is the single source of truth. `useRouteParam` reads it through
  `useSyncExternalStore`. `history.pushState` does not fire `popstate`, so the setter dispatches a custom `showcase:routechange`
  event after pushState, and the store listens to `popstate` and that event. Every reader (App, sidebar, pages) then sees the
  same value. A router library would add weight for one parameter.
- **Polaris compatibility.** Inside an iframe (`window.self !== window.top`), when `window.CustomEvent.fireTop` exists, `App`
  calls `fireTop('magellanNavigator.permalink.set', { relativePath: PAGE_PATH + location.search, title })` so the parent
  frame's URL matches. It runs in the same effect that sets `document.title`, so the title is the current page's header
  title, including a page's `usePageHeader` override (see "Page header" in [showcase-shell.md](showcase-shell.md)).
  The router's setter only changes the URL; it does not notify Polaris. The type is declared in `src/client/types/polaris.d.ts`.
- **Theme persistence as a ServiceNow user preference.** The choice is the user preference `x_2350307_twdaisy.theme`,
  so it follows the user to any browser. The server renders it into `<html data-theme>` with Jelly, so the first paint
  already has it. A scripted REST API saves it. See `page-loading.md`.
  With no saved theme, `data-theme` is removed, so daisyUI's defaults apply (sand, or sand-dark when the browser prefers
  dark; see `docs/sand-theme.md`, "Default theme").
  A saved value that is not in `themes` is rendered as no theme, so the page falls back to the defaults. The REST API
  rejects unknown themes.
  The themes are `light`, `dark`, `sand` and `sand-dark`. Sand is ServiceNow's Next Experience palette; see `sand-theme.md`.
- **Registry as the single source.** The sidebar, the home page cards, and the router all read `components` in
  `src/client/registry.ts`. Adding a page touches one file (plus the page file), so the three views cannot drift apart.
- **Why daisyUI and not `@servicenow/react-components`.** The SDK guide recommends `@servicenow/react-components`.
  This example uses daisyUI and Tailwind on purpose, because demonstrating that integration is the example's purpose.

## How

### Files

| File | Role |
|---|---|
| `src/client/themes.ts` | `themes` (the four daisyUI themes enabled in `styles/app.css`: `light`, `dark`, `sand`, `sand-dark`), the `Theme` type, and `THEME_LABELS` (the switcher labels: Light, Dark, Sand, Sand dark). |
| `src/client/types/polaris.d.ts` | The `fireTop` type for the Polaris host. |
| `src/client/hooks/useRouteParam.ts` | `useRouteParam(name)`: a `useSyncExternalStore` over `location.search`. The setter writes with `pushState` and dispatches `showcase:routechange`. `null` deletes the key. Exports `PAGE_PATH`. |
| `src/client/components/RouteLink.tsx` | `<a href="?component=<slug>">` (`href="?"` for home). A plain left-click calls the setter, then `onNavigate` if given. Modifier and middle clicks use the browser. Other anchor attributes pass through. |
| `src/client/components/ThemeProvider.tsx` | `ThemeProvider` / `useTheme()`: owns `data-theme` on `<html>`, starts from the server-rendered theme, and saves changes as the user preference (`themePreference.ts`). |
| `src/client/registry.ts` | `categories`, `components`, and the `Category` / `ComponentEntry` types. Each entry has a Lucide `icon` and a short `subtitle` for the header strip. |
| `src/client/components/DemoSection.tsx` | A titled daisyUI card that wraps one example. Its title is an `<h2>`; the optional `actions` node sits at the right end of the title row. Each page's first card is its intro, `About the <name>`. |
| `src/client/pages/HomePage.tsx` | The home page: an `About this showcase` card (intro and a link to the integration doc), and one card group per non-empty category, each card with its icon. Exports `SITE_TITLE` and `HOME_HEADER` (Home's header). |
| `src/client/App.tsx` | Holds the rail's expanded state (from `showcase-sidebar-expanded`) and renders `Shell` with `Sidebar` and `MobileMenu`. The theme controls are rendered inside both. Resolves the page header (registry defaults plus the page's override), passes it to `Shell`, sets `document.title` from it and notifies Polaris. |
| `src/client/components/shell/` | `Shell.tsx` (layout and page fade), `Sidebar.tsx` (the rail), `MobileMenu.tsx` (phone menu), `ThemeControls.tsx` (the light/dark switch and theme menu), `railItem.ts` (row classes), `storage.ts`. See [showcase-shell.md](showcase-shell.md). |
| `src/client/main.tsx` | Renders `<ThemeProvider><App /></ThemeProvider>`. |
| `scripts/check-css.mjs` | `REQUIRED_CLASSES` includes the shell's classes (`.tooltip-right`, `.tooltip-bottom`, `.bg-es-surface`, `.bg-es-divider`, `.border-es-divider`). |

### Routing

`?component=<slug>` selects a page, and no parameter (or an unknown slug) shows the home page. There is no other
parameter. The rail and the phone menu are `RouteLink`s to these URLs, so a link is a real `href` and works with the
browser's own open-in-new-tab.

### Flow: registry to sidebar, home, and router

1. `components` (the registry) holds `{ slug, name, category, icon, subtitle, Page }`. `icon` is a `LucideIcon` (a type from `lucide-react`, used with a named import).
2. `App` finds the entry whose `slug` matches `?component=`. If there is none, it renders `HomePage`. The entry's `icon`,
   `name` and `subtitle` are the header strip's defaults.
3. The rail (`Sidebar.tsx`) loops over `PAGE_GROUPS`, the categories that have entries. Each one gets a group row, then one `RouteLink`
   per entry in it, with the icon drawn at stroke 2 when active. The phone menu (`MobileMenu.tsx`) loops over the same groups.
4. `HomePage` loops over the same `categories`, skips empty ones, and renders a `card` per entry, with the entry's icon (20px, stroke 1.5) before the name.

### Adding a component page (Tasks 5-12)

1. Create `src/client/pages/components/<Name>Page.tsx` with a default export component. Do not add an `<h1>`: the header
   strip shows the title. Start the page with `<DemoSection title="About the <Name>">`, holding a description and a link to
   the daisyUI docs page.
2. Add one entry to the category's file in `src/client/categories/` (for example `actions.ts`): `{ slug: '<slug>', name: '<Name>', category: '<Category>', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }`. The subtitle is shown under the title in the header strip. `src/client/registry.ts` combines the category files into `components`, so it does not need to change.
   - `icon` is required. Import it by name from `lucide-react` (pinned at 1.78.0) at the top of the category file, for example `import { MousePointerClick } from 'lucide-react'`. Pick an icon that hints at the component, and check it exists first with `ls node_modules/lucide-react/dist/esm/icons/ | grep <kebab-name>`. Use a different icon from the other pages where you can.
   Add the page's daisyUI classes to that task's line in `REQUIRED_CLASSES` (`scripts/check-css.mjs`).
3. Run `pnpm build && pnpm check:css`. The sidebar, home card, and route are added automatically.

### Verify

- `pnpm typecheck`: exits 0.
- `pnpm build && pnpm check:css`: exits 0 and prints `check:css passed`. The build log shows the generated CSS size.
- `pnpm dev`: serves `main.js` and `generated/tailwind.css` (both HTTP 200). Stop it afterwards. No `tailwindcss --watch` process should remain.
- Browser checks (`pnpm e2e e2e/shell.spec.ts`): the theme switch changes colors and survives a reload;
  `?component=nope` shows the home page; back and forward work after rail clicks; at phone width the menu opens from the top
  bar; no URL contains `#`. The rail, tablet and phone cases are in [showcase-shell.md](showcase-shell.md), "Verify".

## Component pages

Notes per category: which components need JavaScript, which are pure CSS, and anything non-obvious.

### Actions

Seven pages: Button, Dropdown, Typeahead, FAB / Speed Dial, Modal, Swap, Theme Controller. Verified in a headless browser (`pnpm dev`).

- **Pure CSS, no JavaScript:** Button (every color, style, size and shape; the `loading` spinner and `btn-active` are CSS too),
  and the open and close behaviour of Dropdown and FAB. Those two open when they get focus (`:focus-within`), so a click on the
  trigger opens them and a click outside closes them.
- **Needs JavaScript for Escape:** Dropdown. CSS cannot react to a key, so the page blurs the focused element on Escape. FAB needs
  no key handling.
- **Typeahead** sits right after Dropdown, because it is built on the daisyUI dropdown, and links to the Dropdown docs. It is not
  a daisyUI component: it is the shared combobox in `components/typeahead/`, in lazy mode, reading the instance's `db_image`
  table. Six demos: lazy search, paged search, an empty search state, a 5-second loading state, a preselected value
  (`10on.png`) and multiple selection (picks toggle in a list that stays open; the closed field shows two badges and `+N`).
  See `docs/typeahead.md`.
- **Needs JavaScript (`showModal`):** Modal. The button calls `showModal()` on a ref, and Escape comes from the native dialog. A click
  on the backdrop (the `<dialog>` itself, not the `.modal-box`) calls `close()`.
- **Pure CSS swap, React state for text:** Swap. The toggle is a hidden checkbox inside a label, so the CSS swaps the on and off content
  without JavaScript. The page keeps the checkbox controlled only to print its state.
- **Theme Controller uses shared state:** its inputs are controlled by `useTheme()`. daisyUI's theme controller is global (`:root:has(input.theme-controller:checked)`),
  so the page's inputs change the whole app and the Theme menu in the sidebar follows them. Each input is a checkbox, radio, or toggle with a `value` naming a theme.
- **FAB is static on this page:** daisyUI's `.fab` is `position: fixed` (the viewport corner), so the demo sets `static` to keep it in its card.

### Data display (part 1)

Pages: Accordion, Avatar, Badge, Card, Carousel, Chat bubble, Collapse, Countdown, Diff. daisyUI has no accordion CSS file; it documents Accordion as collapse items that share a radio `name`.

- **Pure CSS (no JavaScript):** Accordion (its one-open behavior is the shared radio `name`), Avatar, Badge, Card, Chat bubble. Also the arrow and plus Collapse examples (a plain checkbox toggles them; checked in the browser), the fixed `collapse-open` and `collapse-close` examples, and the Diff resizer, which is the browser's native `resize: horizontal`.
- **JavaScript:**
  - Countdown ticks with `setInterval` and writes the digits into `--value` through a cast style. The interval is cleared on unmount.
  - Carousel buttons call `scrollBy` on the carousel element. The carousel itself is CSS scroll snapping. The buttons are `<button>`s, not `#item` anchors, so the URL keeps only its `?component=` query.
  - Collapse keeps its state in React where the page shows the state as text ("State: open", "Open item: ...").
- **Accordion:** collapse items with `collapse-arrow` or `collapse-plus`, each with a radio input. The radios share one `name`, so the browser allows only one checked item. React state only drives the "Open item" text.
  Because they are radios, an open item cannot be closed by clicking it again; daisyUI accordions behave this way.
- **Diff dragging:** the handle is a 12px native CSS resize grip at the bottom-right of the diff. Mouse drag works (checked in headless Chromium). Touch drag also worked in headless Chromium with synthetic CDP touch events, but this was not tried on a real phone or tablet, and the grip is small, so touch precision is limited.


### Data display (part 2)

Eleven pages: Aura, Data Table, Hover 3D, Hover Gallery, Kbd, List, Stat, Status, Table, Text Rotate and Timeline. Ten
of them are pure CSS: they render markup and daisyUI classes, and need no JavaScript beyond React rendering. Data Table is
the exception: it is the React component in `components/data-table/` and keeps its page in React state (see
`docs/data-table.md`).

- **Hover 3D** and **Hover Gallery** react to the mouse through daisyUI's `:hover` and `:has(:hover)` rules. The
  markup has a required shape: Hover 3D needs one face followed by eight empty layers, and Hover Gallery takes one
  child per item (the item count sets the columns, up to nine).
- **Text Rotate** animates through its words with a CSS keyframe. It pauses on hover and respects reduced motion.
- **Table** has two pinned examples. `table-pin-rows` needs a box with a fixed height and `overflow: auto`
  (`h-64 overflow-auto`), and `table-pin-cols` needs a box with a limited width and `overflow: auto`
  (`max-w-md overflow-auto`). Without the box, nothing scrolls and the pin has no effect.
- **Timeline** and **List** are structure-only: a timeline uses `timeline-start`, `timeline-middle`, `timeline-end` and an
  `hr` between events. A list row uses `list-row` with `list-col-grow` or `list-col-wrap` on its columns.
- **Aura** wraps one element (a card, button, input, badge and so on) in an animated conic-gradient border. The border
  uses `currentColor`, so the wrapper's text color sets it. The animation is CSS only. Under `prefers-reduced-motion`
  daisyUI slows it to a quarter of its speed (it does not stop), so it stays visible but calmer.
- **Kbd**, **Stat** and **Status** have no interactive behavior.
- **Data Table** (`DataTablePage.tsx`) uses `DataTable` and `usePagination` from `components/data-table/`. Its pagination
  row, its fixed header and its full-height box are described in `docs/data-table.md`.

Skipped in the install check: none. The installed daisyUI 5.8.3 ships all nine listed components, plus Aura (an extra effect component added by the controller). Its files are named
`hover3d`, `hovergallery` and `textrotate` (no hyphen), but the class names are `.hover-3d`, `.hover-gallery` and
`.text-rotate`, which is what the slugs use.

The slugs match the daisyUI docs URLs (`hover-3d` maps to Hover 3D), not the "Hover 3D Card" label in the plan.

### Navigation

Pages: Breadcrumbs (`breadcrumbs`), Dock (`dock`), Link (`link`), Menu (`menu`), Navbar (`navbar`), Pagination (`pagination`), Steps (`steps`), Tabs (`tabs`), Mega Menu (`megamenu`).

- **Why the Dock is overridden.** daisyUI's `.dock` is `position: fixed` at the bottom of the viewport, so a dock
  on a demo page would cover the showcase's own content. Each dock demo sits in a `relative` box with a fixed height
  (`h-40`, `overflow-hidden`), and the dock gets the Tailwind `absolute` utility on top of `dock`. The utility layer
  wins over daisyUI's component layer, so the dock stays inside its box. The `dock-active` class marks the selected item.
- **Which components need JavaScript.** Dock, Tabs, Steps and Pagination keep their active item in React state (`useState`)
  and change it on click, so they need JavaScript. Mega Menu needs no React state: its panels use the browser's Popover API
  (`popover="auto"` on the panel, `popoverTarget` on the trigger), which opens, closes and dismisses them. Breadcrumbs,
  Menu and Navbar are CSS only: no state, only daisyUI classes.
  Link is CSS only for its links. Its one button styled as a link counts clicks with state, to show that the page stays put.
- **Steps.** The state is the count of completed steps. Steps before the count get `step-primary`. Next completes
  the following step, and Back un-completes the last one. Both buttons are disabled at their end.
- **Pagination is a pattern, not a class.** daisyUI documents pagination but ships no `pagination.css`. The page builds
  it from a `join` group of `join-item btn` buttons, and the current page gets `btn-active`. Previous and Next are
  disabled at the ends. The current page is React state, and the buttons are not links, so the URL does not change.
  `join`, `join-item` and `btn-active` are in `REQUIRED_CLASSES`. `btn-active` is also emitted by daisyUI's own
  button stylesheet, so its RED check can never fail; the other two do.
- **Mega Menu.** The top-level items are `button popoverTarget="<id>"`, and each panel is a sibling `div popover="auto" id="<id>"`.
  The Popover API handles the click-to-open, switch-on-another-item, outside-click and Escape behavior. Each demo has its own
  id prefix, so ids stay unique. `megamenu-vertical` is itself a popover: the nav carries `popover` and a button outside it
  opens it, because the vertical variant's `[popovertarget]` items are headings, not triggers. Panel links are `RouteLink`s to
  this page.
- **Demo links stay on the showcase.** Links that navigate use `RouteLink` with this page's own slug, so a click
  sets `?component=<this page>` and the page stays the same. The Dock and Tabs demos use buttons, and the Steps
  demo uses buttons, so they never change the URL. No demo uses `href="#..."`, because hash routes break the
  query-string router.
- **Tabs docs link.** The Tabs page is slug `tabs`, but daisyUI's docs page is `/components/tab/`, so the link uses that path.
  Each tab is followed by its own `tab-content` panel, because daisyUI shows a panel only when it directly follows its
  active tab (`.tab-active + .tab-content`).
- **Full class names.** Variants and sizes come from lookup objects of full strings (for example `SIZE_CLASS.sm`),
  never from template strings, so Tailwind's scanner sees every class.

### Feedback

Seven pages: Alert, Loading, Progress, Radial progress, Skeleton, Toast, Tooltip. Verified in a headless browser (`pnpm dev`). No component was skipped: daisyUI 5.8.3 ships all seven (Radial progress is `radialprogress.css` in `node_modules/daisyui/components/`, but the class is `.radial-progress`).

- **Pure CSS, no JavaScript:** Alert (variants, styles, actions), Loading (styles and sizes), and Skeleton. Tooltip is CSS too: its tip is the `::before` pseudo-element, drawn from `data-tip`.
- **Needs JavaScript:** Progress and Radial progress follow a `range` slider. Progress sets the native `<progress value>`. Radial progress sets `--value` through `style`, which is the documented daisyUI way to drive the ring. It is the one inline style in this task, and `--size` and `--thickness` are Tailwind arbitrary properties (`[--size:8rem]`), so they stay full class names.
- **Toast needs JavaScript:** each click adds an item to state and starts a `setTimeout` (3 s) that removes it. The timer IDs live in a `useRef` Map. Removing a toast clears its timer through the Map. The unmount effect clears every pending timer, so navigating away does not fire a state update on an unmounted page. The toast container renders only while toasts exist.
- **Toast position is intentionally the viewport corner:** daisyUI's `.toast` is `position: fixed`, so the container is not inside its demo card. The page uses `toast-end toast-bottom` (bottom-right) and says so in the card description. This is the one component that keeps its fixed position; the rule that contains fixed components does not apply to it.
- **Tooltip wraps a focusable `<button>`:** daisyUI shows the tip on hover and on `:focus-visible` of a child, so the keyboard check (Tab to the button) works without JavaScript.

### Data input

Fifteen pages (Calendar, Checkbox, Fieldset, File input, Filter, Label, Radio, Range, Rating, Select, Input, Textarea, Toggle, Validator, OTP). daisyUI 5.8.3 ships a CSS file for each of them.

- **Pure CSS vs React state.** Every control shows its value next to it, so each one is a controlled React component. Several components are styled entirely by CSS: Fieldset and Label are layout only; the Filter hides its unchecked buttons with CSS (`:has(:checked)`); the Validator hint is shown by CSS from the browser's validation state. The OTP and Calendar pages need JavaScript for their behavior (see below).
- **Validator** uses daisyUI's `:user-invalid` state, which applies after the user has changed the field, so the hint appears on blur or after an edit, not on page load. The hint is driven by the input's own `type`, `min`, `max` and `pattern` attributes. No custom CSS or validation code.
- **Calendar** uses `react-day-picker` **9.13.1**, pinned exactly. daisyUI 5.8.3's `calendar.css` styles react-day-picker's v9 class names (`rdp-*`) under the `.react-day-picker` root class, so the page passes that root class through `className` and needs no other CSS. The native `<input type="date">` fallback was not needed.
- **OTP** renders one daisyUI `otp` label per digit (one span and one input each), not one input for the whole code. That is what lets focus move between boxes. Typing a digit moves focus forward; Backspace on an empty box moves back and clears the previous digit.
- **File input** works only because of the Sass-safe rewrite. daisyUI 5.8.3's `file-input` CSS has math inside a `var()` fallback that the Sass step rejects. See [Sass rejects math inside a var() fallback](tailwind-daisyui-integration.md#why).

### Layout

Eight pages: Divider, Drawer, Footer, Hero, Indicator, Join, Mask, Stack. Verified in a headless browser (`pnpm dev`).

- **Pure CSS, no JavaScript:** Divider, Footer, Hero, Indicator, Join and Mask. Each is a class on a plain element. Indicator and Join use
  `indicator-item` and `join-item` on children. Join lives in daisyUI's `utilities/join.css`, not in `components/`, so the file list in
  `node_modules/daisyui/components` has no `join.css`.
- **Interactive, JavaScript on the page:** Stack. Clicking the stack moves the top card to the back (React state holds the card order).
  The stack is a `<button>` so it is keyboard-operable.
- **Drawer uses a checkbox, so it needs no JavaScript to open:** the demo's toggle label and overlay label work on the hidden checkbox.
  The page only mirrors the checkbox into React state to print whether it is open.
- **Drawer demo is self-contained:** the demo uses its own checkbox id, `layout-demo-drawer`, so its labels control only this drawer.
- **Drawer demo containment:** daisyUI's `drawer-side` is `position: fixed` to the viewport, so it would escape the demo box. The demo
  puts the drawer in a `relative h-64 overflow-hidden` box, sets the `.drawer` wrapper to `h-full`, and overrides the demo's `drawer-side`
  with `absolute h-full`. The drawer then stays inside the box.


### Mockup

These four components are pure CSS (no JavaScript). Each one is a frame: the content goes inside it, and the frame adds the chrome (dots, an address bar, a camera notch or a code background). The pages keep the content static.

- **Mockup Code** shows a string constant, not a runtime read: the first lines of `src/client/styles/app.css`. If `app.css` changes, update the constant in `src/client/pages/components/MockupCodePage.tsx` to match.
- **Mockup Phone** is sized by its container. The page puts it in a fixed-width box (`w-64`) so it does not fill the card.

## Sample pages

The last rail group, **Sample Pages**, holds full pages built from several components, not one page per daisyUI component.
The rail, the phone menu and the home page pick the group up from `categories/sample-pages.ts` with no other change.

### Files

- `src/client/pages/samples/<page>/`: one folder per sample page. `DashboardPage.tsx` is the page's default export and owns its state.
  Its other files hold the pieces it composes, the page's data and pure rules, and nothing else.
- `src/client/categories/sample-pages.ts`: `samplePages`, one `ComponentEntry` per sample page (`slug`, `name`, `category: 'Sample Pages'`, `icon`, `Page`).
  `registry.ts` appends it to `components`.
- `e2e/dashboard.spec.ts` and `e2e/data-table-view.spec.ts`: the browser tests for the two pages. `pages.spec.ts` checks each page at
  both widths as it checks every slug, with one exception for the full-screen page (see "Data Table View").

### Dashboard

Slug `dashboard`. It is the React version of an approved design, with 14 sample incidents. The parts:

- **Score cards** (`ScoreCards.tsx`): four `card`s with a `card-title`, a value and a help button that opens the drawer on that
  card's topic. Two of them have a `progress` bar: Resolved within SLA (success) and Weekly target (primary, capped at 100%).
- **State badges** (`StateBadges.tsx`): a `role="group"` of five `<button aria-pressed>` badges (All, New, In progress, On hold,
  Resolved), each with its count. The active one is `badge-primary`.
- **Filters** (`FilterBar.tsx`, with the shared `Typeahead` from `components/typeahead/` in local mode; see `docs/typeahead.md`): a priority dropdown (a `btn`-sized `input` trigger, so it has the same
  surface and border as the date field; the panel is a `menu` with `menuitemradio` items), a date input (`input`, "Opened on or after"),
  an assignee combobox (`role="combobox"` with a `listbox` popup, ARIA APG list autocomplete), and "Clear filters" (`btn btn-ghost`).
  The list opens on focus, typing, the arrow keys (Alt+ArrowDown opens without moving) or the chevron (`Show people`). Empty text, or
  text that is exactly a name, lists everyone; other text lists the names that contain it, the same rule as the table. ArrowUp and
  ArrowDown move the active option (wrapping), Home and End jump to the ends, Enter picks, Escape closes, and a second Escape clears
  the text. "No matches" shows when nothing fits. Filters combine. The options are `menu` items like the Priority menu's, with
  the menu's own padding. The keyboard-active option gets daisyUI's `menu-focus`, which paints the same `base-content`/10 colour as
  the mouse hover while focus stays in the input. A hand-picked `bg-base-200` on the `<li>` was tried first: it differed from the
  hover colour, looked pressed in on the dark themes (darker than the `base-100` panel), and stacked with the hover on the same row.
- **Table** (`IncidentTable.tsx`): renders through `DataTable` (`components/data-table/`, see `docs/data-table.md`) with `table-zebra`, and
  `hover:bg-base-content/10` rows (unselected) so the hover shows on the lifted dark cards. It takes `summary` and `actions`; the Dashboard
  passes its column menu as `actions` and uses none of the optional `pagination`, `fixedHeader` or `fullHeight` props. A row click selects
  the incident (`bg-primary/15`, `data-selected="true"`) and opens its record. Each sortable header holds a button and an `aria-sort`;
  a click cycles ascending, descending and off. "Sortable columns" (`SortableColumnsMenu.tsx`, a `dropdown` with a `toggle` per column)
  turns a column's sorting off. A column that cannot sort has no button and no `aria-sort`. An empty result shows "No incidents match these filters".
- **Drawer** (`DetailDrawer.tsx`): a daisyUI `drawer drawer-end` wrapping the whole page. `drawer-side` holds the panel and a
  `drawer-overlay` label ("Close panel") that closes it. Focus moves to the panel's close button (`data-drawer-close`) on open and goes
  back to the opener on close. Escape closes it. The checkbox id comes from `useId()`, so two drawer hosts on one page do not clash.
  `fill` makes the drawer take the height its parent leaves (`docs/showcase-shell.md`, "Fill pages"). The panel holds one of two bodies:
  - `HelpContent.tsx`: the topic's title, intro and sections (`HELP` in `incidents.ts`), and "Other topics" buttons (`btn btn-sm btn-outline`)
    that switch the topic inside the drawer.
  - `RecordContent.tsx`: the incident's SLA bar (`progress` success under 50%, warning to 80%, error from 80% or on a missed SLA),
    its details, description and activity.

Data and the pure rules (filter, sort, score cards, `nextSort`, `stateCounts`) live in `incidents.ts` and have no React, so
they are easy to reason about. The page never mutates its input arrays.

Its intro is the `About the Dashboard` card, with the `Help for this page` button in the card's title row (`DemoSection`'s
`actions`). It calls `usePageHeader` so the header's subtitle shows how many incidents the filters leave
(`Incidents assigned to your groups: <shown> of 14 shown`). The override is gone on the next page.

Its daisyUI classes are listed in `scripts/check-css.mjs` (the `// Dashboard sample page` line). The page links to the daisyUI
component docs it uses (`DAISYUI_COMPONENTS` in `DashboardPage.tsx`).

### Data Table View

Slug `data-table-view`, `fill: true`. Every incident in one full-height card. Its parts:

- **Heading row**: the `Incidents` heading, the summary `N of 14 incidents`, and the **Filter** button (`btn btn-outline btn-sm`, with
  `aria-expanded`). With filters applied the button shows a `badge-primary` count and a visually hidden " active", so its name is
  "Filter 2 active" for two filters.
- **Table**: `IncidentTable` with `fixedHeader` and `fullHeight`, paged 10 rows at a time by `usePagination`, with the pagination row
  under it. The rows scroll inside the card; the header row and the pagination row stay in place.
- **Record**: a row click opens `RecordContent` in the same `DetailDrawer` host as the Dashboard.

The **filter drawer** (`FilterDrawer.tsx`) has four filters: State, Priority, Opened on or after (a date input) and Assigned to (the
shared `Typeahead` in local mode, filling the panel). Each applied filter adds one to the badge.

- The drawer edits a **draft** copy of the applied filters. Choosing a value changes nothing in the table.
- **Apply filters** copies the draft to the page, returns to page 1, closes the drawer and returns focus to the Filter button.
- **Clear all** empties the draft only; the table changes on Apply.
- Close, Escape and a click on the overlay discard the draft. `FilterDrawer` is mounted only while the drawer is open, so reopening
  starts from the applied filters.
- Apply is used instead of live filtering because the open drawer covers the right part of the table: a live list would change rows
  the user cannot see while choosing.
- A new filter or a new sort starts at page 1. Filters that match nothing show "No incidents match these filters", the Clear filters
  button, and no pagination row.

**Focus and Escape.** Opening the drawer moves focus to "Close filters", with reduced motion and with motion allowed. daisyUI keeps
`drawer-side` hidden for a 0.1s transition delay when it opens, and `focus()` is ignored while the panel is hidden, so `DetailDrawer`
waits for the side's animations to finish before it focuses the close button, unless focus has already moved inside the panel while it
animated (for example into "Assigned to"); that focus is kept. A close (Close, the overlay or Escape) returns focus to the
Filter button. In the "Assigned to" field, Escape first closes the list, then clears the typed text (the Typeahead calls
`preventDefault`); `DetailDrawer` ignores an Escape that was already prevented, so only the next Escape closes the drawer.

Files: `src/client/pages/samples/data-table-view/` (`DataTableViewPage.tsx` owns the applied filters, sort, paging and drawer state;
`FilterDrawer.tsx` owns the draft). It shares `dashboard/incidents.ts` (the data and `filterIncidents`/`sortIncidents`),
`IncidentTable.tsx`, `DetailDrawer.tsx` and `RecordContent.tsx` with the Dashboard. The playground copy is in
`playground/pages/samples/data-table-view/`, listed in `mirrors.json`.

**No About card.** The page is one full-height table card, so it has no `About the …` card and no daisyUI docs link. `e2e/pages.spec.ts`
has a named exception for it (`FULL_SCREEN_PAGES`): its first `h2` must be `Incidents`, and only the About and docs-link assertions are
skipped. The single `h1`, the overflow and the console-error checks still run for it.

### Adding a sample page

1. Create `src/client/pages/samples/<page>/` with a `<Name>Page.tsx` default export. Keep state in that page component, and put
   data and pure logic in their own files.
2. Add one entry to `src/client/categories/sample-pages.ts`, with a Lucide icon no other page uses. Add `fill: true` when the page is one
   full-height card whose table scrolls inside it (`docs/showcase-shell.md`, "Fill pages").
3. Add the page's daisyUI classes to a `// <Name> sample page` line in `REQUIRED_CLASSES` (`scripts/check-css.mjs`).
4. Add `e2e/<page>.spec.ts` for its behaviour, with roles and labels, and run `pnpm e2e`. `pages.spec.ts` picks up the slug. A page
   with no About card needs an entry in its `FULL_SCREEN_PAGES` map.
5. Add the page to the playground's Templates section (`docs/playground.md`, section 4, "Templates"). `pnpm check:playground`
   fails until it is there.

### Verify

- `pnpm typecheck` and `pnpm test`: exit 0.
- `pnpm build && pnpm check:css`: exits 0 and prints `check:css passed`.
- `pnpm e2e e2e/dashboard.spec.ts`: `13 passed`. As a regression check, removing the Escape handler in `DetailDrawer.tsx`
  makes the record drawer test fail (the test was run that way and then reverted).
- `pnpm e2e e2e/data-table-view.spec.ts`: the filter flow, paging and the record drawer on an instance. It needs an instance, so it
  only type-checks here (`pnpm typecheck`). The same flow runs in the playground without one: `pnpm e2e:playground`
  (`playground/e2e/data-table-view.spec.ts`, 22 passed and none skipped, including the focus and Escape tests above, the typed-focus test and the Dashboard
  record focus test in the same file).

## README screenshots

The images in `docs/images/` are taken from the deployed page on the dev instance, not from `pnpm dev`, so they show
what ships. To retake them:

1. Build and deploy (`pnpm build && pnpm run deploy`; `now-sdk install` does not build), then open `<instance>/cache.do` as admin so `/uxta/` serves the new stylesheet.
2. Open `x_2350307_twdaisy_showcase.do` at a 1280×800 viewport, with the theme set to `sand` (the rail's Theme menu;
   the choice is saved as your user preference).
3. `showcase.png` is the home page with the rail expanded (`localStorage['showcase-sidebar-expanded'] = '1'`), taken at 1280×800 in `sand`. It is the only image in `docs/images/`.
