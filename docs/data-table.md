# Data Table

## 1. Why

**The problem.** The showcase tables were raw `<table>` markup in each page. Every page that needed a long list, a
header that stays on top, or a table that fills its panel had to repeat the same wrapper and the same paging logic.

**What the component adds.** `DataTable` wraps a daisyUI `table` in a scrolling box and can add three things, each
optional:

- **Pagination.** A summary ("Showing 11–20 of 120") and page buttons below the table (`TablePagination`). The page
  state comes from `usePagination`.
- **Fixed header.** The header row stays at the top while the rows scroll. It needs a box with a limited height.
- **Full height.** The box fills its parent instead of having its own height, so the pagination row stays visible
  under the rows.

Every other prop (`aria-label`, `className` for `table-zebra`, `table-xs`, `table-pin-cols`, event handlers, and so on)
goes to the `<table>` itself.

**Constraints found along the way.**

- A daisyUI pinned header (`table-pin-rows`) paints the cells `bg-base-100`. The table sits on a card (`bg-es-card`),
  which differs from `base-100` in the dark themes, so the pinned cells would show a band. The component overrides the
  pinned header and pinned column backgrounds with the card colour.
- A pinned header or pinned column only works inside a box that scrolls. Without the box nothing scrolls and the pin has
  no effect.
- The ServiceNow page runs in quirks mode and Prototype.js. Nothing here relies on either: the page list is plain arrays
  built with `[...Array(n).keys()]`.

**Alternatives rejected.**

- *A column-definition grid component (columns as objects, rendered by the component).* It would take over the markup
  the showcase and the samples show, and the classes and cell content could not be written as plain JSX. The table stays
  as markup, and the component only adds the wrapper.
- *A table library.* A new dependency, which the project avoids (`.claude/rules/code-quality.md`), for features the
  wrapper already covers.
- *The component paginating the rows itself (it receives all rows).* The page then has to pass every row, and a server
  fetch cannot be paged by the component. The component receives only the rows of the current page, so a page that
  loads one page from the server (`pagination.total` from the server's count) works the same way as a client-side list.

## 2. How

### Files

All four are in `src/client/components/data-table/`. The playground has verbatim copies of the same four files in
`playground/components/data-table/`, listed in `playground/mirrors.json`.

| File | What it holds |
|---|---|
| `DataTable.tsx` | The component: the scrolling box, the table, the pinned-header classes, the scroll-to-top on a page change |
| `TablePagination.tsx` | The pagination row: the summary, the Previous and Next buttons, the page buttons and the gaps |
| `usePagination.ts` | The hook that keeps the current page and returns the rows of that page, and the `Pagination` and `PaginationState` types |
| `pageItems.ts` | The pure page-number model (`pageCount`, `clampPage`, `pageItems`). It has no imports, so `scripts/test-page-items.mjs` loads it directly |

The showcase page is `src/client/pages/components/DataTablePage.tsx` (category `data-display-2.ts`, slug `data-table`).
The playground page is `playground/components/data-table.tsx`.

### API

`DataTable` takes the props of a native `<table>` (`ComponentProps<'table'>`) and these extra props:

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `pagination` | `Pagination` | none | When given, the pagination row is rendered below the box |
| `paginationClassName` | `string` | none | Extra classes for the pagination row |
| `fixedHeader` | `boolean` | `false` | Keeps the header row (and the footer row) on top while the rows scroll |
| `fullHeight` | `boolean` | `false` | The box fills its parent (`flex-1`, `min-h-0`) instead of sizing itself |
| `boxClassName` | `string` | none | Extra classes for the scrolling box, for example `h-64` for a fixed height |

The table always gets `table`, and the pinned-column background classes. `className` is added to the table.

`Pagination` (from `usePagination.ts`):

| Field | Type | Meaning |
|---|---|---|
| `page` | `number` | The current page, from 1 |
| `pageSize` | `number` | Rows per page |
| `total` | `number` | All rows, across every page |
| `onPageChange` | `(page: number) => void` | Called with the page the user picked |

`usePagination<T>(items, pageSize)` returns `{ rows, setPage, pagination }`:

- `rows` is `items.slice` for the current page.
- `setPage` sets the page directly.
- `pagination` is the object to pass as the `pagination` prop.

The stored page is clamped during render. If the list shrinks so the stored page is past the last one, the page moves to
the last page and stays there when the list grows again.

`TablePagination` takes `Pagination` plus `className`. It clamps the page it shows, so a stale page never shows an
empty table with a wrong summary. An empty list shows "Showing 0 of 0" and one page.

### Page list

`pageItems(page, count)` decides the buttons between "Previous page" and "Next page":

- 7 pages or fewer: every page number.
- The page is 4 or less: pages 1 to 5, a gap, and the last page.
- The page is `count - 3` or more: the first page, a gap, and the last five pages.
- Otherwise: the first page, a gap, the page before, the page, the page after, a gap, and the last page.

A gap is a `btn-disabled` span marked `aria-hidden`, so a screen reader hears only the page buttons. Each page button has
the name "Page N", and the current page has `aria-current="page"`. The summary is an `aria-live="polite"` paragraph.

### Height and the box

The box is the scrolling element (`data-table-box`). Its parent must have a definite height for `fixedHeader` and
`fullHeight` to do anything:

- **Fixed header:** give the box a height with `boxClassName` (the showcase uses `h-64`, the playground `h-64`). The box
  is `overflow-auto`, so the rows scroll inside it.
- **Full height:** the root becomes `flex h-full min-h-0 flex-1 flex-col`, and the box `min-h-0 flex-1 overflow-auto`.
  The parent must have a height (the showcase and the playground use `h-96`). The pagination row is `shrink-0`, so it
  keeps its height at the bottom while the box takes the rest.
- **Neither:** the box is `overflow-auto` with no height limit, so a wide table scrolls sideways and the page grows
  downwards.

The `min-h-0` matters: a flex child has `min-height: auto` by default and would grow to fit its rows instead of
scrolling.

The Data Table View sample page gets its height from the shell's `fill` flag instead of an `h-96` parent: the card takes the height
the screen leaves, and the chain of `min-h-0` wrappers reaches the box (`docs/showcase-shell.md`, "Fill pages").

**Pinned columns and several header cells.** With `table-pin-cols`, daisyUI makes every `th` sticky on both edges. A header row
with several `th` then has its cells cover one another when the table scrolls. Put `[&_thead_th:not(:first-child)]:static` on the
table so only the first column stays pinned, as the showcase demo does (`DataTablePage.tsx`).

### Pinned background

`fixedHeader` adds `table-pin-rows` and the classes `[&_thead_tr]:bg-es-card` and `[&_tfoot_tr]:bg-es-card`. Pinned
columns (`table-pin-cols`) get `bg-es-card` on their header cells, and a zebra-striped pinned column keeps the stripe
colour (`bg-base-200`) on its even rows. The values are the card tokens from `styles/app.css`, so all four themes follow.

### Scroll to top

When the page changes, `DataTable` sets the box's `scrollTop` to 0 in a `useLayoutEffect`. A new page starts at its
first row, not at the scroll position of the previous page. The effect runs on the first render too, so the box starts
at the top.

### Styling

The classes are full names written in the source, so Tailwind scans them. The table sizes (`table-xs` to `table-xl`) and
`table-pin-cols` are written in the showcase page and the playground page; `table-pin-rows` and `btn-disabled` are
written in `DataTable.tsx` and `TablePagination.tsx`. The required ones are listed in `scripts/check-css.mjs`
(`// Data Table component`).

### Playground copies

`playground/components/data-table/` is byte for byte the four files above. `playground/mirrors.json` lists them.
When one of the four changes, copy it over the playground copy in the same commit. `pnpm check:playground` reports a
copy that differs from its source (`docs/playground.md`, section 6).

The playground page keeps the same six variations as the showcase page (`About the Data Table`, `Default`,
`Pagination`, `Fixed header`, `Full height` and `Table properties`), with the same markup, so the sync check passes for
this component. The `About the Data Table` variation is not written in the component file: `registry.ts` builds the
`About the <Name>` card of every component with `withAbout` (`playground/about.tsx`, `docs/playground.md`), from the
component's `name`, `summary` and `docsUrl`.

## 3. Verify

Unit tests of the page-number model (18 cases; `pnpm test` runs it too):

```sh
node scripts/test-page-items.mjs        # prints "test-page-items passed (18 cases)"
```

Playground browser tests, no instance needed. The suite covers the pagination, the native table properties, the fixed
header, the pinned background in all four themes, a new page at the top, and the full-height layout at 1280px and 390px:

```sh
pnpm playground:build
pnpm e2e:playground data-table.spec.ts  # every test passes
```

The variations suite also checks every variation of the component (`variations.spec.ts`). Set `PLAYGROUND_PORT` and
`E2E_CHROMIUM_PATH` as in `docs/playground.md` when they are needed.

The built CSS (the required classes, and the minified output):

```sh
pnpm build && pnpm check:css            # check:css exits 0
```

The instance suite, run against a deployed instance (`docs/e2e.md`):

```sh
pnpm e2e e2e/data-table.spec.ts         # the Pagination, Fixed header and Full height sections
```

The instance spec reads the showcase page (`pageUrl('data-table')`), so it needs `E2E_BASE_URL` or the dev server with
instance credentials. It cannot run without an instance.
