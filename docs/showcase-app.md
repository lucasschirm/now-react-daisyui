# Showcase app shell

The shell is the frame every component page sits in: a daisyUI drawer layout, a persisted theme switcher,
`?component=<slug>` routing, and a home page. It is built only from daisyUI classes and Tailwind utilities,
so the component pages only add registry entries. The CSS comes from the Tailwind build (see `tailwind-daisyui-integration.md`).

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
  frame's URL matches. It runs in the same effect that sets `document.title`, so the title is the current page's title.
  The router's setter only changes the URL; it does not notify Polaris. The type is declared in `src/client/types/polaris.d.ts`.
- **Theme persistence in `localStorage`.** The choice is stored under `showcase-theme`. Storage can throw (private
  mode, blocked site data), so every access is wrapped in try/catch and the app renders without it.
  With no stored theme, `data-theme` is removed, so daisyUI's defaults apply (light, or dark when the browser prefers dark).
- **Registry as the single source.** The sidebar, the home page cards, and the router all read `components` in
  `src/client/registry.ts`. Adding a page touches one file (plus the page file), so the three views cannot drift apart.
- **Why daisyUI and not `@servicenow/react-components`.** The SDK guide recommends `@servicenow/react-components`.
  This example uses daisyUI and Tailwind on purpose, because demonstrating that integration is the example's purpose.

## How

### Files

| File | Role |
|---|---|
| `src/client/themes.ts` | `themes` (the five daisyUI themes enabled in `styles/app.css`) and the `Theme` type. |
| `src/client/types/polaris.d.ts` | The `fireTop` type for the Polaris host. |
| `src/client/hooks/useRouteParam.ts` | `useRouteParam(name)`: a `useSyncExternalStore` over `location.search`. The setter writes with `pushState` and dispatches `showcase:routechange`. Exports `PAGE_PATH`. |
| `src/client/components/RouteLink.tsx` | `<a href="?component=<slug>">` (`href="?"` for home). A plain left-click calls the setter. Modifier and middle clicks use the browser. |
| `src/client/components/ThemeProvider.tsx` | `ThemeProvider` / `useTheme()`: owns the `showcase-theme` storage and `data-theme` on `<html>`. |
| `src/client/registry.ts` | `categories`, `components`, and the `Category` / `ComponentEntry` types. |
| `src/client/components/DemoSection.tsx` | A titled daisyUI card that wraps one example. |
| `src/client/pages/HomePage.tsx` | The home page: an intro, a link to the integration doc, and one card group per non-empty category. |
| `src/client/App.tsx` | The shell: drawer (controlled, closes on navigation), navbar, theme dropdown, sidebar (empty categories hidden), and routing. Sets `document.title` and notifies Polaris. |
| `src/client/main.tsx` | Renders `<ThemeProvider><App /></ThemeProvider>`. |
| `scripts/check-css.mjs` | `REQUIRED_CLASSES` now includes the shell's classes (`.drawer-toggle`, `.menu-title`, `.theme-controller`, `.dropdown`, `.card`). |

### Flow: registry to sidebar, home, and router

1. `components` (the registry) holds `{ slug, name, category, Page }`.
2. `App` finds the entry whose `slug` matches `?component=`. If there is none, it renders `HomePage`.
3. The sidebar (`menu`) loops over the categories that have entries, one `menu-title` each, then one `RouteLink` per entry in that category.
   The active entry gets `menu-active`.
4. `HomePage` loops over the same `categories`, skips empty ones, and renders a `card` per entry.

### Adding a component page (Tasks 5-12)

1. Create `src/client/pages/components/<Name>Page.tsx` with a default export component.
2. Add one entry to the category's file in `src/client/categories/` (for example `actions.ts`): `{ slug: '<slug>', name: '<Name>', category: '<Category>', Page: <Name>Page }`. `src/client/registry.ts` combines the category files into `components`, so it does not need to change.
   Add the page's daisyUI classes to that task's line in `REQUIRED_CLASSES` (`scripts/check-css.mjs`).
3. Run `pnpm build && pnpm check:css`. The sidebar, home card, and route are added automatically.

### Verify

- `pnpm typecheck`: exits 0.
- `pnpm build && pnpm check:css`: exits 0 and prints `check:css passed`. The build log shows the generated CSS size.
- `pnpm dev`: serves `main.js` and `generated/tailwind.css` (both HTTP 200). Stop it afterwards. No `tailwindcss --watch` process should remain.
- Browser checks (run in a browser against the instance): the theme switch changes colors and survives a reload;
  `?component=nope` shows the home page; back and forward work after sidebar clicks; at a narrow width the sidebar is a drawer
  opened by the navbar toggle; no URL contains `#`.

## Component pages

Notes per category: which components need JavaScript, which are pure CSS, and anything non-obvious.

### Actions

Six pages: Button, Dropdown, FAB / Speed Dial, Modal, Swap, Theme Controller. Verified in a headless browser (`pnpm dev`).

- **Pure CSS, no JavaScript:** Button (every color, style, size and shape; the `loading` spinner and `btn-active` are CSS too),
  and the open and close behaviour of Dropdown and FAB. Those two open when they get focus (`:focus-within`), so a click on the
  trigger opens them and a click outside closes them.
- **Needs JavaScript for Escape:** Dropdown. CSS cannot react to a key, so the page blurs the focused element on Escape. FAB needs
  no key handling.
- **Needs JavaScript (`showModal`):** Modal. The button calls `showModal()` on a ref, and Escape comes from the native dialog. A click
  on the backdrop (the `<dialog>` itself, not the `.modal-box`) calls `close()`.
- **Pure CSS swap, React state for text:** Swap. The toggle is a hidden checkbox inside a label, so the CSS swaps the on and off content
  without JavaScript. The page keeps the checkbox controlled only to print its state.
- **Theme Controller uses shared state:** its inputs are controlled by `useTheme()`. daisyUI's theme controller is global (`:root:has(input.theme-controller:checked)`),
  so the page's inputs change the whole app and the navbar switcher follows them. Each input is a checkbox, radio, or toggle with a `value` naming a theme.
- **FAB is static on this page:** daisyUI's `.fab` is `position: fixed` (the viewport corner), so the demo sets `static` to keep it in its card.

### Data display (part 1)

_Added by Task 6._

### Data display (part 2)

_Added by Task 7._

### Navigation

_Added by Task 8._

### Feedback

Seven pages: Alert, Loading, Progress, Radial progress, Skeleton, Toast, Tooltip. Verified in a headless browser (`pnpm dev`). No component was skipped: daisyUI 5.8.3 ships all seven (Radial progress is `radialprogress.css` in `node_modules/daisyui/components/`, but the class is `.radial-progress`).

- **Pure CSS, no JavaScript:** Alert (variants, styles, actions), Loading (styles and sizes), and Skeleton. Tooltip is CSS too: its tip is the `::before` pseudo-element, drawn from `data-tip`.
- **Needs JavaScript:** Progress and Radial progress follow a `range` slider. Progress sets the native `<progress value>`. Radial progress sets `--value` through `style`, which is the documented daisyUI way to drive the ring. It is the one inline style in this task, and `--size` and `--thickness` are Tailwind arbitrary properties (`[--size:8rem]`), so they stay full class names.
- **Toast needs JavaScript:** each click adds an item to state and starts a `setTimeout` (3 s) that removes it. The timer IDs live in a `useRef` Map. Removing a toast clears its timer through the Map. The unmount effect clears every pending timer, so navigating away does not fire a state update on an unmounted page. The toast container renders only while toasts exist.
- **Toast position is intentionally the viewport corner:** daisyUI's `.toast` is `position: fixed`, so the container is not inside its demo card. The page uses `toast-end toast-bottom` (bottom-right) and says so in the card description. This is the one component that keeps its fixed position; the rule that contains fixed components does not apply to it.
- **Tooltip wraps a focusable `<button>`:** daisyUI shows the tip on hover and on `:focus-visible` of a child, so the keyboard check (Tab to the button) works without JavaScript.

### Data input

_Added by Task 10._

### Layout

_Added by Task 11._

### Mockup

_Added by Task 12._
