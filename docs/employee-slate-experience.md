# Employee Slate experience

The showcase gains an experience, `?experience=employee-slate`, that copies the look of ServiceNow's Employee Slate
(Lux / AIUX) experience. This document records where its design values come from. Each part of the experience gets its
own section as it is built.

## Source

The experience `/aiux/employeeslate` on a customer-style instance, captured 2026-12-13.

Why a runtime capture was needed:

- The AIUX loader builds the palette at runtime from layered `--theme-level-*`, `--matched-*` and `--neutral-*` CSS
  variables. The theme records hold seeds (primary `#004761`, accent `#63DF4E`, neutral `#f8f7f4`), not the colours the
  page uses. Reading the theme records gives the wrong palette, so the values were read from the running page.
- Employee Slate cannot be installed on the developer instance, because its Now Assist dependencies are blocked there.
  AIUX assets also return 404 on that instance. The capture therefore could not be made on the developer instance.

The raw capture is kept locally and is not committed to the repository.

## Tokens

The Sand themes (`sand` and `sand-dark`) hold the palette. The full token table is in
[sand-theme.md](sand-theme.md). Two values have no daisyUI variable, so they are kept as CSS variables that the
experience reads:

| variable | light (`sand`) | dark (`sand-dark`) | AIUX variable | Used for |
|---|---|---|---|---|
| --es-surface | #edece9 | #0d0d0c | --theme-background | page and sidebar background |
| --es-divider | #c2c1be | #3e3e3b | --neutral-400 | dividers and borders |

Both are set per theme in a `@layer base` block in `src/client/styles/app.css`, under `[data-theme="sand"]` and
`[data-theme="sand-dark"]`. They are exposed as the Tailwind colours `es-surface` and `es-divider` through
`@theme inline`, which gives the classes `bg-es-surface`, `bg-es-divider`, `border-es-divider` and `text-es-divider`.

Why `@theme inline`: a plain `@theme` makes Tailwind resolve `var(--es-surface)` once, at `:root`. The Sand values are
set under the `data-theme` element, so a `:root` lookup would not see them. With `@theme inline`, the utility writes
`var(--es-surface)` where it is used, so it reads the value from the `data-theme` element that holds the utility.

The classes are generated only when a source file uses them. The purge scans `src/client` only, so the utilities appear
in the built CSS once the experience components use them.

## Routing

The experience is selected by two query parameters. Both are query strings, never hash routes, because hash routes break
inside the Polaris iframe (see [showcase-app.md](showcase-app.md)).

| URL | Shows |
|---|---|
| `?experience=employee-slate` | The experience, section `home` |
| `?experience=employee-slate&section=canvas` | Section `canvas` (also `inbox`, `orgchart`) |
| `?experience=employee-slate&section=nope` | Section `home` (an unknown or missing section) |
| `?experience=nope` | The showcase home (an unknown experience) |
| `?component=button` | The showcase, as before |

How it works:

- `App.tsx` reads `useRouteParam('experience')`. When the value is `employee-slate` it returns `<EmployeeSlatePage />`
  instead of the drawer shell. Every hook in `App` runs before that return, so the hook order does not change.
- The title is `Employee Slate · Tailwind CSS + daisyUI showcase`. The existing title effect covers it, and the Polaris
  permalink uses the same query string.
- The section is read with `useRouteParam('section')` and `parseSection` (in `nav.ts`). Unknown values become `home`.
- `setRouteParams({ ... })` (in `useRouteParam.ts`) sets several keys in one `pushState`. A `null` value deletes the key.
  The home card calls `setRouteParams({ experience: 'employee-slate', component: null })`, so a showcase `component`
  does not stay in the URL. Browser back returns to the previous URL, so Back from a section returns to the home view.
- Every link is an `<a href="?experience=employee-slate&section=<id>">`. A plain left click is prevented and calls the
  router. Modifier and middle clicks keep the browser's default, as `RouteLink` does.

## Shell and sidebar

Files: `src/client/experiences/employee-slate/` (`SlateShell.tsx`, `SlateSidebar.tsx`, `nav.ts`, `icons.tsx`,
`storage.ts`, `EmployeeSlatePage.tsx`).

### Why the theme is nested

The experience sets `data-theme="sand"` (or `sand-dark`) on its own root `div`. It never changes `<html>` or the
`showcase-theme` key, so leaving the experience restores the showcase theme exactly as it was. Nesting also keeps the
Sand palette scoped to the experience: the root paints its own background (`bg-es-surface`) and text colour, so it does
not depend on the page-level `:root` rule in `app.css`, or on the ServiceNow platform's unlayered `html, body` paint.

### Layout

`SlateShell` is a grid, `grid h-screen grid-cols-[auto_1fr] overflow-hidden`. The first column is the sidebar `aside`,
and the second is the content area. The page card has `rounded-t-[27.2px]`, and its sticky header holds the Back button, which is hidden on the top-level sections (see "Back").
When `pageKey` (the section) changes, the old content fades out over 150ms, then the new content renders with no enter
animation. With reduced motion the swap is immediate.

### Sidebar

The `aside` is the grid column. It is 52px wide when collapsed and 18rem (288px) when expanded above 1024px, so the
content moves. The width transition is `duration-250` with `cubic-bezier(0.3,0,0.29,1)`, on both the `aside` and the
`nav`. Between 769px and 1024px the `aside` stays 52px, and the expanded `nav` overlays the content (see "Mobile" for
the phone case).

Values used (from the capture, see Source):

- Section item: 40×40 (`h-10 w-10`), `rounded-[9999px]`, icon 24×24 with a 20×20 SVG, label `text-sm leading-5`.
- Rail padding `py-4 px-3`, so the first item sits at x = 12.
- Active and hover background `bg-secondary` (`#e3e2df` in Sand light). Focus outline 2px `primary` with offset 2px.
- Divider `h-px w-11/12 mx-2 bg-es-divider`: 11/12 of the items column, so it is 25.7px wide collapsed (x = 20) and about 242px expanded.
- Expanded `nav` border `border-r border-es-divider`.
- Surface `bg-es-surface` (`#edece9` light, `#0d0d0c` dark), from the capture (see Source).
- Tooltips on the collapsed rail only: `tooltip tooltip-right` with `data-tip`. While a tray is open they are hidden
  with `before:hidden after:hidden`, and the rail background becomes `bg-base-300`.

Expanded state is kept in `EmployeeSlatePage`. It starts from `localStorage['slate-sidebar-expanded'] === '1'` and is
written on every change as `'1'` or `'0'`. Every storage access goes through `storage.ts`, which wraps it in try/catch.
When storage is blocked the rail still expands and collapses, and it simply does not remember the state.

Reduced motion: every transition in the experience has `motion-reduce:transition-none`, and the page fade in JS swaps at
once when `prefers-reduced-motion: reduce` matches.

### Scheme

`scheme` starts from `localStorage['slate-color-scheme']` (`light` or `dark`). With no stored value, it follows
`matchMedia('(prefers-color-scheme: dark)')`. The user menu switches it (see "User menu and dark mode").

### Deviations from the capture's literal classes

- `rounded-[9999px]` instead of `rounded-full`. Tailwind 4's `rounded-full` computes to `3.35544e+07px` in Chromium, so
  the capture's `9999px` is written out.
- The `nav` has `overflow-hidden` only when expanded. When collapsed the tooltips extend past the 52px rail (see
  `hover-collapsed.png`), so `overflow-hidden` would clip them. Tooltips are hidden while expanded anyway.
- The expanded label has `max-w-full`. Without a `max-width` value the capture's `max-width` transition cannot run.
- The labels and tray items have `text-left`. A `button` centres its text by default, which moved "Chat history" and
  "Notifications" to the middle of the expanded rail.

### Verify

`e2e/employee-slate.spec.ts`, desktop rail group. At 1440×900: the rail is 52px. The first item is 40×40 at x = 12, the divider is at x = 20 and 25–26.5px wide,
the root background is `rgb(237, 236, 233)`, and the item's `border-radius` is `9999px`. The expand test samples the nav
width inside the page at 100ms (between 52 and 288) and at 400ms (exactly 288). The `main` element then sits at x = 288.

## Mobile

At 768px and below there is no rail. `SlateMobileMenu` renders a top bar and the menu. The page card gets
`max-[768px]:pt-[52px]`, so the top bar does not cover the content.

### Top bar and menu

- The top bar is `absolute inset-x-0 top-0 z-[3] flex h-16 px-4 py-3`, and holds the `Expand Menu` button
  (`tooltip tooltip-bottom`, `data-tip="Open"`).
- The menu overlay is `fixed inset-0 z-[9999] bg-black/40 backdrop-blur-[2px]`, with `role="dialog"` and
  `aria-label="Navigation"`. Its panel is `w-4/5` (312px at 390px wide) with `bg-es-surface`.
- The menu opens and closes at once, with no animation. It closes on a pick (which also calls `setRouteParams`), on a
  click on the dimmed area outside the panel, on the close button, on Escape, and when the viewport grows past 768px.

### Layout check

At 390px the grid has one visible child (the sidebar is `display: none`). The content therefore sits in the `auto`
column, which stretches to the full width, and the `1fr` column stays empty. The e2e suite checks that the page does not
overflow horizontally at 390px for each section.

### Diagrams

Widths are CSS pixels. `|` marks an edge, and `[..]` marks a control.

1440 collapsed (rail 52px, content from x = 52):

```
 0    52
 +----+-----------------------------------------+
 |[=] | [<]                                     |  rail: 52px, icons only
 |(H) |                                         |  content starts at x = 52
 |( ) |   Canvas          (h1, text-3xl)        |
 |( ) |                                         |
 |----|                                         |
 |( ) |                                         |
 |    |                                         |
 |(bl)|                                         |  Notifications
 |(us)|                                         |  user avatar
 +----+-----------------------------------------+
```

1440 expanded (rail 288px, the content moves to x = 288):

```
|[=]  Employee Slate     |  [<]
| Home                   |  Canvas
| Canvas                 |
| Tasks and requests     |
| Org chart              |
|------------------------|
| Chat history           |
|                        |
| Notifications          |
| [user]                 |
```

900 expanded (tablet overlay, the aside stays 52px and the content does not move):

```
|[=] |  main x = 52, unchanged
|Home|  (the nav is 288px wide and sits over the content, z 9999)
|Cvs |
|Tsk |
```

390 menu (no rail; the top bar is 64px; the panel is 80%, 312px):

```
+-----------------------------+----------+
| [=] Employee Slate          | dimmed   |  overlay, bg-black/40
| (Home)                      |          |  panel 312px, bg-es-surface
| Canvas                      |          |
| Tasks and requests          |          |
| Org chart                   |          |
| ----------------------      |          |
| Chat history                |          |
+-----------------------------+----------+
```

### Verify

`e2e/employee-slate.spec.ts`: the phone menu test (390×844) checks that the nav is hidden, the dialog is open with a
312px panel, a pick closes it and sets the section, and Escape and a click at (370, 400) close it. The shrink test
expands at 1280 and then resizes to 375, and checks that the page has no horizontal overflow and no open dialog.

## Trays

Files: `SlateTray.tsx`, `data.ts`, and the tray wiring in `EmployeeSlatePage.tsx`. The tray is rendered by `SlateShell`
as a direct child of the experience root, after the content column. Its `absolute` coordinates are therefore measured
from the root, not from the content column (which would offset and clip it).

Two trays sit beside the rail: Chat history and Notifications. `openTray` in `EmployeeSlatePage` holds the open one, or
`null`. The rail toggles and the phone menu's "Chat history" item both set it.

### Position

The panel is `absolute inset-y-0 z-[1000] w-[22rem]`, 352px wide, with `border-r border-es-divider` and the capture's
`shadow-[10px_0_15px_-3px_rgba(0,0,0,0.1)]`. Its left edge is the rail width: `left-[52px]` when the rail is collapsed,
and `left-[18rem]` when it is expanded above 1024px. Between 769px and 1024px the panel stays at `left-[52px]` (the
expanded rail overlays the content there, so the tray does not move). At 768px and below it is `left-0 w-full`.

### Open: wipe

The panel mounts at once. Its inner wrapper (`flex h-full w-full flex-col`) animates the clip path:

- Mounts with `[clip-path:inset(0_100%_0_0)]`, then switches to `[clip-path:inset(0)]` on the next frame.
- Always has `transition-[clip-path] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)]`, so the wipe runs left to right.

Why the inner wrapper and not the panel: the panel carries the fade-out opacity. Animating its clip path would let the
wipe and the fade fight over the same element. The wrapper owns the wipe, and the panel owns the fade.

Why a reflow read before the frame: a `requestAnimationFrame` alone can run before the browser has computed the closed
state for a freshly mounted element. Without a computed starting value there is no transition, and the content appears
at once. `Wipe` reads `offsetWidth` in its effect so the closed state is computed first.

Switching from one tray to the other re-keys the wrapper, so the new content wipes in too.

### Close: fade

The panel gets `opacity-0` and keeps `transition-opacity duration-250 ease-[cubic-bezier(0.3,0,0.29,1)]`. It is removed
250ms after the close. The content stays mounted during the fade (the `shown` state keeps the last open tray).

Reopening during the fade cancels the unmount and sets the panel back to `opacity-100`. The wrapper is not re-keyed, so
the content does not wipe again. The "reopened during its fade" e2e test covers this.

### Closing triggers

- The active rail toggle (clicking the same tray again).
- The × button (`aria-label="Close"`) in either tray's header.
- Escape. This is an accessibility addition: the instance does not close on Escape.
- A pick of a section, which closes any open tray.

Escape is a document `keydown` listener, registered only while a tray is open. The user menu registers its own Escape
listener in the capture phase on `window`, and stops the event there. So Escape with the user menu open closes only the
menu, and the tray stays open.

### Reduced motion

Under `prefers-reduced-motion: reduce` the wrapper starts revealed and the fade is skipped. Both are read with
`matchMedia` at the moment of change, and every transition also has `motion-reduce:transition-none`.

### Content

- Chat history: a header with the title (`h2.text-lg.font-normal`) and the × button, then a "New Chat" ghost button with a
  pencil icon (inert), then the centred "No chat yet". Opening it sets `chatUnread` to false, so the red dot clears.
- Notifications: a header with the title, a kebab button (`aria-label="More options"`) that opens a daisyUI dropdown with
  "Mark all as read", and the × button. Each notification has an unread dot (`status status-primary`) when unread. With
  no notifications, the empty text is shown. `bellUnread` is true while any notification is unread, which shows the red
  dot on the Notifications toggle.
- Data (`data.ts`) is placeholder: five notifications, three unread, and the user "Alex Morgan". Nothing comes from an
  instance.

### Verify

`e2e/employee-slate.spec.ts`, "trays" group (1440×900):

- The Notifications panel mounts at x = 52 and width 352. Sampled inside the page, the wrapper's `clip-path` is not
  `inset(0px)` at 60ms and is `inset(0px)` at 400ms.
- The panel's opacity is strictly between 0 and 1 at 120ms after a close, and the panel is removed by 400ms.
- Two quick clicks end closed. A click during the fade reopens the tray.
- The Chat history panel sits at x = 288 next to an expanded rail, and its red dot is gone.
- "Mark all as read" removes the three unread dots and the bell's red dot.

The "phone" group (390×844) opens Chat history from the phone menu and checks the panel is 390 wide. The "tray on resize"
test opens Notifications at 1280, resizes to 375, and checks the panel is 375 wide or closed, with no horizontal overflow.

## User menu and dark mode

Files: `SlateUserMenu.tsx`, and the scheme wiring in `EmployeeSlatePage.tsx`. The menu is passed to the sidebar as its
`userSlot`, so `SlateSidebar.tsx` does not grow.

### Button

The user button is a `div role="button" tabIndex={0} aria-haspopup="menu" aria-expanded` with the accessible name
"Alex Morgan". It activates on Enter and Space as well as on click.

- Collapsed: `size-10 p-1`, a `tooltip tooltip-right` with `data-tip="Alex Morgan"`.
- Expanded: full width, `pl-1 pr-3 py-1`, with the name (`text-sm font-bold truncate`) after the avatar.
- The avatar is a daisyUI `avatar avatar-placeholder` with `bg-neutral text-neutral-content` and the initials "AM".
- Hover is `hover:bg-secondary`.

The button uses `rounded-[9999px]`, not `rounded-full`, for the same reason as the rail items (see "Deviations" in
"Shell and sidebar").

### Menu

The menu is `absolute bottom-full left-0 mb-2 w-[13.5rem] rounded-2xl bg-base-100 p-2 shadow-lg z-[1001]`. It sits above the
button and extends to the right of the rail. Its items are 40px tall buttons with a 20px icon, in this order:

1. Profile (inert; it closes the menu).
2. Dark theme: `role="menuitemcheckbox"` with `aria-checked`, and a `toggle toggle-sm ml-auto` on the right. The item
   calls `onToggleScheme`, and the menu stays open.
3. Preferences (inert; it closes the menu).
4. Back to showcase: calls `onExit`, which clears `experience` and `section` from the URL.

The Dark theme toggle is an `input` inside the menu button, as the capture's structure has it. It is `tabIndex={-1}`,
`readOnly` and `aria-hidden="true"`, so the menu item alone takes focus and is announced, and the input only shows the
state. This nests interactive content inside a `button`, which is not valid HTML. It is kept to match the capture's
structure, and the item's name and state are exposed by the `menuitemcheckbox` role.

The menu closes on an outside click (a `mousedown` listener on the document), and on Escape (see "Trays" for the Escape
ordering). Dismissing with Escape returns focus to the button.

### Dark mode

Dark mode is a toggle in the user menu, as in Employee Slate. It switches the experience between `sand` and `sand-dark`.
It only changes the experience root's `data-theme`, never `<html>` or the `showcase-theme` key. So "Back to showcase"
restores the showcase's own theme exactly as it was, and the experience's dark palette does not leak out.

Data flow: `toggleScheme` in `EmployeeSlatePage` flips `scheme` and writes `slate-color-scheme` through `writeStored`.
Storage is wrapped in try/catch, so a blocked storage still switches the theme for the page view.

### Verify

`e2e/employee-slate.spec.ts`, "user menu" group (1440×900):

- Showcase set to dark (as `pickTheme` does in `shell.spec.ts`), then the experience: the root is `sand`. Dark theme
  switches the root to `sand-dark` with background `rgb(13, 13, 12)`, the menu stays open, and `slate-color-scheme` is
  `dark`. Back to showcase leaves `html[data-theme]` at `dark` and `showcase-theme` at `dark`.
- Escape closes the menu and leaves an open Chat history tray open.
- A click outside closes the menu.

## Pages

Files: `sections/HomeSection.tsx`, `sections/CanvasSection.tsx` (also exports `RequestRow`), `sections/InboxSection.tsx`,
`sections/OrgChartSection.tsx`, `sections/FloatingAskBar.tsx`, the data in `data.ts`, and the wiring in
`EmployeeSlatePage.tsx`. `renderSection()` picks the page for `section`. `PageFade` keys on the section, so each page
fades in and out the same way.

Everything on these pages is mock data in `data.ts`. No page calls an instance, and no record is created or changed.

### Home

Matches the capture's Home page. A centred column with the greeting "Hi <first name>, Let's get it done!", where the first name is
`USER.first`. Below it is the ask bar: a rounded form with a textarea, a ghost "+" and a green mic. Three chips sit under
it. The sparkle beside the greeting is `SlateIcon size={32}`, 32×32 as in the capture.

- Enter submits, Shift+Enter adds a newline, and blank text does nothing.
- Submitting, or clicking a chip, shows "You asked: <text>" in a `role="status"` line and clears the textarea.
- The answer is not generated. The line only echoes the question.

### Canvas

Matches the capture. The header is "Canvas", with its subtitle and a pencil button that does nothing. The Requests
widget shows the first two of `REQUESTS`, and "View more" shows all five and hides itself.

### Tasks and requests

Matches the capture. There are two tabs, Tasks and Requests. The Requests tab lists `REQUESTS` with the same rows as
Canvas. The Tasks tab lists `APPROVALS`.

- Approve or Reject fades the card out over 150ms, then removes it. With reduced motion the card leaves at once.
- When none are left, the empty state appears: "You're all caught up", then "View completed items". That button lists
  the decided approvals with an "Approved" or "Rejected" badge.
- Filters (New, In Progress, Complete) and Priorities are display only. They change nothing.

### Org chart

Matches the capture. The tree is built from `PEOPLE` by `levelsOf`, one row per level: the top manager, then Alex
Morgan (highlighted with `ring-2 ring-primary`), then Alex's reports.

- The search keeps the people whose name contains the query, ignoring case. A match is shown on its own row.
- No match shows "No contents to show".

### Floating ask bar

On every page except Home. `SlateShell` renders it through its `overlay` slot, inside the content column, not inside the
page content. The page content fades on navigation, so a bar inside it would fade too. The bar is `absolute bottom-6
left-1/2 -translate-x-1/2`, so it centres on the content column: at 1440 with the rail collapsed that is x = 746 (the
capture's 52 + 1388/2), and with the rail expanded it moves to 864. At 390 it fits the viewport. Submitting sends the text to Home through
`ask()` in `EmployeeSlatePage`, which sets `question` and the section.

Pages other than Home get `pb-28`, so the bar never covers the last content.

### Back

Hidden on the four top-level sections (Home, Canvas, Tasks and requests, Org chart), as in the capture, so
`showBack` is `false` there. The button stays in the header as `invisible`, which keeps the header height. It is
reserved for drill-down pages. Its `onBack` calls `history.back()`, which can leave the experience when a section was
opened directly from a link. The "sections switch from the rail" test checks that the button is hidden on Canvas.

### What is not mimicked

- The real chat and its answers. Now Assist and generated replies are not reproduced, and the ask bar only echoes.
- Voice input. The mic button is inert.
- Live records. The requests, approvals and people are fixed strings in `data.ts`. Approvals and filters do not change
  any data outside the page.
- The Canvas pencil and the Priorities sort. Both are inert.
- The illustrations in the empty states. The capture uses an artwork image, which is not copied. The empty states use
  text only.

### Verify

`e2e/employee-slate.spec.ts`, the "pages" group (1440×900):

```
E2E_CHROMIUM_PATH=... SN_SDK_KEY_SOURCE=env SN_SDK_ENCRYPTION_KEY="$(cat ~/.config/now-sdk/encryption.key)" \
  pnpm e2e e2e/employee-slate.spec.ts --grep "pages|routing|no errors"
```

- "home ask bar echoes": Enter shows "You asked: vpn", a blank Enter shows no status, and a chip echoes its text.
- "home ask bar matches the capture": the form has `border-radius: 32px` and background `rgb(244, 243, 240)`, the mic is
  `rgb(104, 227, 83)` and 40×40, the greeting is 36px, and the sparkle's SVG is 32×32.
- "canvas view more lists five" and "approvals empty state" check the counts and the completed list.
- "org chart search": "zzz" shows "No contents to show", and "alex" shows one card.
- "floating ask bar sends to home": the bar on Canvas sends `printer` to Home.
- "page fade on navigation": the old content's opacity drops below 1 during the fade, then the new page is at opacity 1.
  The test samples every 5ms over the fade. A single sample at 40ms failed under four workers, because the fade starts
  on the next animation frame.

The "no errors and no overflow" group now checks the greeting for Home (`toContainText`), since Home's `h1` is the
greeting, not "Home".
