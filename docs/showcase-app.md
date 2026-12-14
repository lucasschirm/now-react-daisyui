# Showcase app shell

The shell is the frame every component page sits in: a daisyUI drawer layout, a persisted theme switcher,
`?component=<slug>` routing, and a home page. It is built only from daisyUI classes and Tailwind utilities,
so the component pages only add registry entries. The CSS comes from the Tailwind build (see `tailwind-daisyui-integration.md`).
Below `lg` the navbar's start and end groups size to their content and the title truncates, so the bar stays within narrow screens and pages do not scroll horizontally.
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
  frame's URL matches. It runs in the same effect that sets `document.title`, so the title is the current page's title.
  The router's setter only changes the URL; it does not notify Polaris. The type is declared in `src/client/types/polaris.d.ts`.
- **Theme persistence in `localStorage`.** The choice is stored under `showcase-theme`. Storage can throw (private
  mode, blocked site data), so every access is wrapped in try/catch and the app renders without it.
  With no stored theme, `data-theme` is removed, so daisyUI's defaults apply (light, or dark when the browser prefers dark).
  A stored value that is not in `themes` (for example a theme name from an older version of the showcase) is ignored by `ThemeProvider`, so the page falls back to the defaults. The stale value stays in storage until the next theme choice overwrites it.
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
| `src/client/hooks/useRouteParam.ts` | `useRouteParam(name)`: a `useSyncExternalStore` over `location.search`. The setter writes with `pushState` and dispatches `showcase:routechange`. `setRouteParams(next)` sets several keys in one history entry (`null` deletes a key). Exports `PAGE_PATH`. |
| `src/client/components/RouteLink.tsx` | `<a href="?component=<slug>">` (`href="?"` for home). A plain left-click calls the setter. Modifier and middle clicks use the browser. |
| `src/client/components/ThemeProvider.tsx` | `ThemeProvider` / `useTheme()`: owns the `showcase-theme` storage and `data-theme` on `<html>`. |
| `src/client/registry.ts` | `categories`, `components`, and the `Category` / `ComponentEntry` types. |
| `src/client/components/DemoSection.tsx` | A titled daisyUI card that wraps one example. |
| `src/client/pages/HomePage.tsx` | The home page: an intro, a link to the integration doc, an "Experiences" card group (Employee Slate, first), and one card group per non-empty category. |
| `src/client/App.tsx` | The shell: drawer (controlled, closes on navigation), navbar, theme dropdown, sidebar (empty categories hidden), and routing. Sets `document.title` and notifies Polaris. With `?experience=employee-slate` it returns `EmployeeSlatePage` instead (see [employee-slate-experience.md](employee-slate-experience.md), "Routing"). |
| `src/client/main.tsx` | Renders `<ThemeProvider><App /></ThemeProvider>`. |
| `scripts/check-css.mjs` | `REQUIRED_CLASSES` now includes the shell's classes (`.drawer-toggle`, `.menu-title`, `.theme-controller`, `.dropdown`, `.card`). |

### Routing: the experience parameter

The showcase has one experience so far, selected by `?experience=employee-slate`. `App` reads that parameter next to
`component`, and renders `EmployeeSlatePage` in place of the drawer shell when it matches. Every other value, including
an unknown one, shows the showcase as before. The experience has its own `section` parameter (`home`, `canvas`, `inbox`,
`orgchart`; missing or unknown means `home`). The full routing rules are in
[employee-slate-experience.md](employee-slate-experience.md), "Routing".
The experience's section pages (Home, Canvas, Tasks and requests, Org chart) and the floating ask bar are described in [employee-slate-experience.md](employee-slate-experience.md), "Pages".

All hooks in `App` run before the early return for the experience, so switching between the two views does not change
the hook order.

### Flow: registry to sidebar, home, and router

1. `components` (the registry) holds `{ slug, name, category, icon, Page }`. `icon` is a `LucideIcon` (a type from `lucide-react`, used with a named import).
2. `App` finds the entry whose `slug` matches `?component=`. If there is none, it renders `HomePage`.
3. The sidebar (`menu`) loops over the categories that have entries, one `menu-title` each, then one `RouteLink` per entry in that category.
   The active entry gets `menu-active`.
4. `HomePage` loops over the same `categories`, skips empty ones, and renders a `card` per entry, with the entry's icon (20px, stroke 1.5) before the name.

### Adding a component page (Tasks 5-12)

1. Create `src/client/pages/components/<Name>Page.tsx` with a default export component.
2. Add one entry to the category's file in `src/client/categories/` (for example `actions.ts`): `{ slug: '<slug>', name: '<Name>', category: '<Category>', icon: <LucideIcon>, Page: <Name>Page }`. `src/client/registry.ts` combines the category files into `components`, so it does not need to change.
   - `icon` is required. Import it by name from `lucide-react` (pinned at 1.78.0) at the top of the category file, for example `import { MousePointerClick } from 'lucide-react'`. Pick an icon that hints at the component, and check it exists first with `ls node_modules/lucide-react/dist/esm/icons/ | grep <kebab-name>`. Use a different icon from the other pages where you can.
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

Ten pages: Aura, Hover 3D, Hover Gallery, Kbd, List, Stat, Status, Table, Text Rotate and Timeline. All nine are
pure CSS: they render markup and daisyUI classes, and need no JavaScript beyond React rendering.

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
- **Drawer demo is self-contained:** the app shell's drawer is a separate instance with the id `showcase-drawer`. The demo uses the id
  `layout-demo-drawer`, so the two never share a checkbox. Opening one does not affect the other.
- **Drawer demo containment:** daisyUI's `drawer-side` is `position: fixed` to the viewport, so it would escape the demo box. The demo
  puts the drawer in a `relative h-64 overflow-hidden` box, sets the `.drawer` wrapper to `h-full`, and overrides the demo's `drawer-side`
  with `absolute h-full`. The drawer then stays inside the box.


### Mockup

These four components are pure CSS (no JavaScript). Each one is a frame: the content goes inside it, and the frame adds the chrome (dots, an address bar, a camera notch or a code background). The pages keep the content static.

- **Mockup Code** shows a string constant, not a runtime read: the first lines of `src/client/styles/app.css`. If `app.css` changes, update the constant in `src/client/pages/components/MockupCodePage.tsx` to match.
- **Mockup Phone** is sized by its container. The page puts it in a fixed-width box (`w-64`) so it does not fill the card.

## README screenshots

The images in `docs/images/` are taken from the deployed page on the dev instance, not from `pnpm dev`, so they show
what ships. To retake them:

1. Deploy (`pnpm run deploy`), then open `<instance>/cache.do` as admin so `/uxta/` serves the new stylesheet.
2. Open `x_2350307_twdaisy_showcase.do` at a 1280×800 viewport, with the theme set to `sand` (the Theme menu, or
   `localStorage['showcase-theme'] = 'sand'`).
3. `showcase.png` is the home page. `employee-slate.png` is `?experience=employee-slate` with the sidebar collapsed.
