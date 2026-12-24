# Showcase shell (Employee Slate layout)

The component showcase (`x_2350307_twdaisy_showcase.do`) uses the layout of ServiceNow's Employee Slate (Lux / AIUX)
experience: a collapsible left rail, a page card with a 56px header strip (the page's icon, title and subtitle, and a
slot on the right for the app), and a phone top bar with a slide-over menu.
Every page of the showcase is a rail item with its own icon. This document records why the shell is built this way, how
it is built, where its numbers come from, and how to check it.

## Why

- **The user asked for it.** The earlier change built a separate copy of Employee Slate, reached through an `experience`
  query parameter, with its own sections, trays and mock data. The user wanted the component showcase itself on Employee Slate's layout,
  so the copy was removed and its shell was moved into the showcase.
- **Reuse the shell that already matches the capture.** The copy's shell already had Employee Slate's widths, easing,
  item shape, tablet overlay and phone menu, each checked against the captures. Moving it kept those values.
- **Rejected: restyle the daisyUI drawer.** A `drawer` does not do a collapsed icon rail, and every width, transition and
  breakpoint would have been matched again by hand.
- **Rejected: category icons with flyout panels.** The user chose one rail with every page in it, so a page is one click
  away and no flyout is needed.
- **Routing is still the query string.** Each page is `?component=<slug>`, and Home is `?` (no parameter). Hash routes
  break inside the Polaris iframe (see [showcase-app.md](showcase-app.md)).

## Source

The values come from `/aiux/employeeslate` on a customer-style instance, captured on 2026-12-13.

The capture was made at runtime, because the theme records are not the colours the page uses. The AIUX loader builds
the palette from layered `--theme-level-*`, `--matched-*` and `--neutral-*` CSS variables. The theme records hold seeds
(primary `#004761`, accent `#63DF4E`, neutral `#f8f7f4`), so reading them gives the wrong palette. Employee Slate also
cannot be installed on the developer instance, because its Now Assist dependencies are blocked there. The raw capture
is kept locally (`docs/superpowers/`, which is not committed).

## Tokens

The Sand themes (`sand` and `sand-dark`) hold the palette. The full token table is in [sand-theme.md](sand-theme.md).
Two values have no daisyUI variable, so they are CSS variables that the shell reads:

| variable | light (`sand`) | dark (`sand-dark`) | AIUX variable | Used for |
|---|---|---|---|---|
| --es-surface | #edece9 | #0d0d0c | --theme-background | rail, page card and phone panel background |
| --es-divider | #c2c1be | #3e3e3b | --neutral-400 | dividers and the expanded rail's border |
| --es-card | #ffffff | base-content 10% into base-100 | — | cards on the page card (DemoSection, home cards, Dashboard) |
| --es-item | `--color-secondary` | `--color-secondary` | (Employee Slate's active pill) | the rail's and phone menu's active and hover pill |
| --es-item-content | `--color-secondary-content` | `--color-secondary-content` | | text and icon on the pill |

The item tokens are a separate pair. In `sand` and `sand-dark` the pill is daisyUI's `secondary`, which is the neutral grey
Employee Slate uses. In `light` and `dark` daisyUI's `secondary` is a saturated colour, so the pill is
`color-mix(in oklab, var(--color-base-content) 10%, transparent)` with the content colour as text. The no-theme case is
the default, Sand, so it has Sand's pill (Sand dark's in a dark browser). Shell rows use the tokens
(`bg-es-item`, `hover:bg-es-item`, `text-es-item-content`), never `bg-secondary`.

They are set per theme in a `@layer base` block in `src/client/styles/app.css`, under `[data-theme="sand"]` and
`[data-theme="sand-dark"]`. They are exposed as the Tailwind colours `es-surface` and `es-divider` through `@theme inline`,
which gives `bg-es-surface`, `bg-es-divider`, `border-es-divider`, `bg-es-item`, `hover:bg-es-item`, `text-es-item-content` and `bg-es-card`.
The dark themes lift `--es-card` 10% toward the text colour, because their surface is base-100 itself (so a shadow is invisible on it) and base-200 is the zebra stripe.

Why `@theme inline`: a plain `@theme` makes Tailwind resolve `var(--es-surface)` once, at `:root`. The Sand values are set
under the `data-theme` element, so a `:root` lookup would not see them. With `@theme inline` the utility writes
`var(--es-surface)` where it is used, so it reads the value from the element that holds the theme.

The shell has no `data-theme` of its own. It paints the app theme that `ThemeProvider` sets on `<html>`.

## Files

| File | Role |
|---|---|
| `src/client/components/shell/Shell.tsx` | The layout: the grid (rail column plus content column), the page card (`data-card`, the scroll container) inside the `main` column, the 56px header strip (`HeaderStrip`, see "Page header"), and `PageFade` (150ms fade between pages). Resets the card's scroll to the top on a page change. |
| `src/client/components/shell/pageHeader.tsx` | The `PageHeader` type, `usePageHeader` (a page's override), `PageHeaderScope`, `usePageHeaderOverride` and `resolvePageHeader`. See "Page header". |
| `src/client/components/shell/Sidebar.tsx` | The desktop and tablet rail, driven from the registry. Exports `PAGE_GROUPS` (the categories with their pages, in registry order). |
| `src/client/components/shell/MobileMenu.tsx` | The phone top bar (`Expand Menu`) and the slide-over menu, from the same `PAGE_GROUPS`. |
| `src/client/components/shell/ThemeControls.tsx` | The light/dark switch and the theme menu. Rendered at the bottom of the rail (`Sidebar`) and of the phone panel (`MobileMenu`). See "Theme controls". |
| `src/client/components/shell/railItem.ts` | The row classes shared by the page links and the theme controls (the 40px pill, its hover and label transition). |
| `src/client/components/shell/ToggleIcon.tsx` | The two toggle icons (`menu`, `menu-close`), drawn to the capture. Everything else is Lucide. |
| `src/client/components/shell/RailTooltip.tsx` | `useRailTooltip`: the one tooltip for the collapsed rail, a `position: fixed` element on `document.body`. See "Rail tooltips". |
| `src/client/components/shell/storage.ts` | `readStored` and `writeStored`: the storage access for the rail's state, wrapped in try/catch. |
| `src/client/components/RouteLink.tsx` | Page links. Passes other anchor attributes through, and takes `onNavigate`, which runs after an in-app navigation. |
| `src/client/App.tsx` | Holds the rail's `expanded` state (from storage), renders `Shell`, and sets the title and the Polaris permalink. |
| `src/client/registry.ts` | Every page's `icon` (a Lucide icon) and its category. The rail, the phone menu and the home page read the registry. |

Storage key: `showcase-sidebar-expanded`, with `'1'` (expanded) or `'0'`. The default is collapsed. The theme is not in
storage: it is the ServiceNow user preference `x_2350307_twdaisy.theme` (`page-loading.md`).

## Layout

The grid is `grid h-screen grid-cols-[auto_1fr] overflow-hidden`, so the page never scrolls. The page card (`data-card`)
is the scroll container: `overflow-auto`, `rounded-t-[27.2px]`, `bg-es-surface`, `px-4`, and its 56px strip is sticky. It sits in
a `main` column with `pt-2 pl-2` (none at 768px and below), so the card starts 8px from the rail and 8px from the top
(x = 60 collapsed, 296 expanded at 1440; x = 0 and y = 0 on a phone). Tests read `[data-card]`'s scroll and background.

### Breakpoints

| Width | Rail | Content |
|---|---|---|
| above 1024px | 52px collapsed, or 18rem (288px) expanded | The expanded rail pushes the content, so the content moves. |
| 769px to 1024px | The aside stays 52px. The expanded `nav` overlays the content (`z-[9999] shadow-md`). | The content does not move. The rail collapses after a page is picked. |
| 768px and below | Hidden (`max-[768px]:hidden`) | The phone top bar and menu. The header strip shares the top bar's row: it has `pl-14`, so the page icon starts right of the `Expand Menu` button. |

The expanded state persists across reloads. A resize keeps it: a rail expanded at 1440px is still expanded after a trip
through 390px and back.

These widths, and Tailwind's `sm:`/`md:`/`lg:` breakpoints, only work on a phone because `index.html` has
`<meta name="viewport" content="width=device-width, initial-scale=1" />` (self-closed: the UI page is processed as XML).
`<sdk:now-ux-globals>` does not add one. Without it a mobile browser lays the page out about 980px wide and scales it
down: on an emulated iPhone 13 (390px) the deployed page had a 980px layout, `sm:` and `md:` matched, and the desktop
rail showed instead of the phone menu. A narrowed desktop window ignores the tag, so the `phone width` tests could not see
this; the `phone device` test in `e2e/shell.spec.ts` emulates the iPhone 13 (`isMobile`) and checks the 390px layout, the
tag and the phone menu. Inside the Polaris iframe the top page's viewport applies, so the tag changes nothing there.

### Rail structure (top to bottom)

- **Top (fixed):** the expand/collapse button (40px circle, `aria-expanded`, `Expand sidebar navigation` /
  `Collapse sidebar navigation`). Its icon is the `menu` glyph, or `menu-close` when expanded (see "Toggle icons" below). When expanded, the text
  **Components showcase** sits beside it.
- **Middle (scrolls, `data-rail-scroll`):** Home first (Lucide `House`), then for each category a group row
  (`data-group="<Category>"`) and that category's pages. The group row is a divider plus the category name. The name
  fades and collapses like the item labels, and the row has the same height in both states, so **no item moves
  vertically** when the rail expands. The scrollbar is hidden. On load and on a page change the active item is brought
  into view. The instance serves the CSS from `/uxta/`, which can apply after the first render, so the rail is re-checked
  on each resize of the scroll region (a ResizeObserver) until the user scrolls the rail (wheel, touch or a key). The
  `deep link keeps the active item in view` and `a deep link stays in view when the stylesheet loads late` tests cover it.
- **Bottom (fixed, `data-rail-footer`):** the light/dark switch and the theme menu. See "Theme controls".

Each page is a `RouteLink`, so a plain left click routes in-app, and modifier clicks open normally. The active item has
`aria-current="page"`, and its icon is drawn at `strokeWidth` 2 (other icons 1.5). The nav is `aria-label="Sidebar
Navigation"`.

### Rail values (from the capture)

- Rail item: 40px tall (`h-10`), `rounded-[9999px]`, icon 20px, label `text-sm leading-5`. Collapsed it is 40px wide and
  centred, expanded it is full width with `px-2.5 gap-2`.
- Rail padding `py-4 px-3`, so the first item sits at x = 12.
- Active and hover background `bg-secondary`. Focus outline 2px `primary` with an offset of 2px.
- Divider `h-px w-11/12 mx-2 bg-es-divider`: 11/12 of the 28px items column, so it is 25.7px wide at x = 20 when collapsed.
- Expanded `nav` has `border-r border-es-divider`.
- Width transition `duration-250` with `ease-[cubic-bezier(0.3,0,0.29,1)]`, on both the aside and the nav.
- Tooltips on the collapsed rail: the `RailTooltip` described under "Rail tooltips" below, not daisyUI's `tooltip` classes.

### Rail tooltips

**Why.** The middle section is a scroll box (`overflow-y-auto`). daisyUI's `tooltip tooltip-right` draws the tip as a
pseudo-element of the item, so the box clips it: a tip on an item near the bottom of the rail was cut off. The tip has to
be drawn outside the box.

**Rejected:** `overflow: visible` on the scroll box (the list would no longer scroll), and a `position: fixed` tip inside
each item (a fixed box inside a `transform` or `filter` ancestor is positioned against that ancestor, and the rail's
items are not a safe place to anchor a fixed box).

**How.** `RailTooltip.tsx` exports `useRailTooltip(enabled)`. `Sidebar` calls it once with `!expanded` and renders the
returned `tooltip` element next to the `nav`. It is one `role="tooltip"` element in a React portal on `document.body`,
so no ancestor can clip it.

- It is `fixed z-[10000]`, 8px to the right of the item's rect and vertically centred (`-translate-y-1/2`). The z-index is
  above the tablet overlay (`z-[9999]`). It is `pointer-events-none`, so it never takes the pointer.
- Colours and shape are daisyUI's tooltip: `bg-neutral text-neutral-content rounded-field text-sm px-2 py-1`, with
  `whitespace-nowrap`.
- Items call `bind(label)` and spread the result onto the link. It shows on mouse enter and on focus, so a keyboard user
  gets the same tip. Each show waits one animation frame, because focusing an item that is off-screen scrolls the rail:
  the scroll event comes before the frame's callbacks, so the tip is placed after the rail has settled.
- The tip hides on mouse leave, on blur, when the rail expands (the hook is disabled), and on any scroll (a window
  listener in the capture phase, which sees the rail's scroll). While a tip shows, the item has `aria-describedby`.
- The expand/collapse toggle uses it too, with `Expand`. While the rail is expanded the toggle shows no tip, because
  the hook is disabled in that state. Showing `Collapse` there would need the hook to run in both states.
- The phone top bar (`MobileMenu`) still uses `tooltip tooltip-bottom`. It sits outside any scroll box, so it is not clipped.
- `.tooltip-right` stays in `scripts/check-css.mjs`, because the daisyUI tooltip page still demos it. The rail tooltip's
  classes (`bg-neutral`, `text-neutral-content`, `rounded-field`) are on the required list.

### Phone menu values

- The top bar is `absolute top-0 left-0 z-[3] flex h-14 items-center px-4`, with the `Expand Menu` button. It is as tall as
  the header strip, so the button and the page icon are centred on one row, and it covers only the button's corner, so the
  right end of the strip (`headerEnd`) stays clickable.
- The overlay is `fixed inset-0 z-[9999] bg-black/40 backdrop-blur-[2px]` with `role="dialog"` and `aria-label="Navigation"`.
- The panel is `w-4/5` (312px at 390px wide) with `bg-es-surface`. Its header reads **Components showcase** and is pinned.
  The page list scrolls between the header and the bottom.
- The panel's bottom holds the theme controls, always expanded. The page list is the only part that scrolls.
- It opens and closes at once, with no animation. It closes on a pick, a click on the dimmed area, the close button,
  Escape, and a resize past 768px.

### Deviations from the capture's literal classes

- `rounded-[9999px]` instead of `rounded-full`. In Chromium, Tailwind 4's `rounded-full` computes to `3.35544e+07px`, so
  the capture's `9999px` is written out.
- The nav has `overflow-hidden` only when expanded. When collapsed the tooltips extend past the 52px rail (see
  `hover-collapsed.png`), so `overflow-hidden` would clip them.
- The expanded label has `max-w-full`. Without a `max-width` value the `max-width` transition cannot run.
- Labels have `text-left`. A `button` centres its text by default.
- Active icons are drawn with a stroke of 2 instead of a filled glyph, because Lucide has no filled variants. The pill
  background still marks the active item.

### Toggle icons

The two toggle icons (the rail button, and the phone top bar and panel close button) are our own SVGs drawn to the
capture (`components/shell/ToggleIcon.tsx`). Lucide has no equivalent of the three-line menu with a left chevron, so the rest
of the shell stays on Lucide.

## Page header

The 56px strip at the top of the page card shows the current page's header, and its right end is a slot for the app.

```
┌──────────────────────────────────────────────────────────────┐
│ [icon]  Dashboard                          [🔔] [avatar ▾]   │
│         Incidents assigned to your groups   ← headerEnd slot │
└──────────────────────────────────────────────────────────────┘
```

### Why

- **The strip was empty.** Each page drew its own `<h1>` and intro at the top of its content, so the strip held nothing and
  every page repeated the same block. The header now holds the title, and the title is the page's only `<h1>`.
- **Pages describe themselves; the app owns the chrome.** A page sets what the strip says about it. The right end belongs
  to whoever adopts the shell as a theme (notifications, a profile menu), so pages never write into it.
- **The tab title must follow the header.** `document.title` and the Polaris permalink title come from the same resolved
  header, including when a page changes its header while it runs.
- **Rejected: header text in the registry only.** It needs no runtime code, but a page could never change its header
  while it runs (the Dashboard's filtered count).
- **Rejected: each page renders a `<PageHeader>` that a portal moves into the strip.** It is the most flexible, but all 69
  pages would have to render it, and the strip's layout would spread into the pages.

### How

- **Defaults from the registry.** `ComponentEntry` has an optional `subtitle` (a short phrase). The header of a page is
  its entry's `icon`, `name` and `subtitle`. Home has no entry, so `HomePage.tsx` exports `HOME_HEADER` (icon `House`,
  title `SITE_TITLE`).
- **Overrides from the page.** A page calls `usePageHeader({ icon?, title?, subtitle? })`. A field it gives replaces the
  default; a field it leaves out keeps it. Call it once per page: each call replaces the whole override, so two callers
  would overwrite each other. The Dashboard uses it for a live subtitle,
  `Incidents assigned to your groups: <shown> of <total> shown`.
- **An override never outlives its page.** `App` wraps the page element in `PageHeaderScope pageKey={slug}`, and the hook
  writes under that key. `usePageHeaderOverride(pageKey)` (in `App`) returns only the override written under the current
  key, and a page's cleanup clears only its own key. During the 150ms fade `PageFade` keeps a copy of the old page on
  screen; that copy carries the old key in its scope, so it cannot change the new page's header.
- **Resolution and the tab title.** `App` builds the header with `resolvePageHeader(defaults, override)` and passes it to
  `Shell` as `header`. The tab title is `<title> · Tailwind CSS + daisyUI showcase`, or the site title alone when the
  header title is the site title (Home). The same effect notifies Polaris (`magellanNavigator.permalink.set`).
- **The strip** (`HeaderStrip` in `Shell.tsx`) is a `<header>` with `sticky top-0 z-[2] h-14 bg-es-surface`. Its row spans the
  full width of the page card (the page content below stays centred at `max-w-[80rem]`), so the icon sits at the card's
  16px left padding (after `pl-14` on a phone) and `headerEnd` at its 16px right padding. The icon is
  24px, stroke 1.5, `aria-hidden`. The title is an `<h1>` (`text-xl leading-7 font-semibold`, one step above the cards' `<h2>`) and the subtitle a `<p>`
  (`text-sm leading-5 text-base-content/70`), both `truncate` in a `min-w-0` column, so a long title cuts off with an
  ellipsis before the slot shrinks. Below 768px the subtitle is hidden and the strip has `pl-14` (see "Breakpoints").
- **The slot.** `Shell` takes `headerEnd?: ReactNode`. It renders at the right end in a `shrink-0` flex row
  (`data-header-end`). The showcase passes nothing, so the strip shows only the page header. An app adds its own content
  in `App.tsx`:

  ```tsx
  <Shell header={header} headerEnd={<><NotificationsButton /><ProfileMenu /></>} …>
  ```

- **The page intro is a card.** The description and the daisyUI docs link that sat under each page's `<h1>` are now the
  page's first card, a `DemoSection` titled `About the <name>` (Home: `About this showcase`). Its title is an `<h2>`, so the
  heading order is the header's `<h1>`, then the cards' `<h2>`s. `DemoSection` takes an optional `actions` node for the
  right end of its title row; the Dashboard puts its `Help for this page` button there.

### Adding a page

Give the registry entry a `subtitle` (a short phrase, about the first clause of the description), and start the page with
`<DemoSection title="About the <name>">` holding the description and the docs link. Do not add an `<h1>`.

## Fill pages

**Why.** A page such as the Data Table View wants its table to fill the card and scroll inside it, with the header row and the
pagination row fixed. That needs an unbroken height chain from the card down to the table box: the card is a flex column with a
height from the shell, and every wrapper between them is `flex-1` with `min-h-0`. A fixed height would not suit both places the
shell runs. The showcase's header strip and the playground's header have different heights, so one fixed height would overflow in
one of them. Taking the height the screen leaves is the only size that works in both.

**How.**

- `ComponentEntry.fill?: boolean` (`registry.ts`). `sample-pages.ts` sets `fill: true` on the page that needs it.
- `App.tsx` passes `fill={active?.fill}` to `Shell`, which passes it to `PageFade`.
- `PageFade` now renders the content wrapper itself, so the fill decision travels with the content through the fade. The
  outgoing copy keeps its own layout: a fill page fades out at full height and a normal page fades out as before.
- The wrapper classes are `PAGE_WRAPPER_CLASS` (`mx-auto w-full max-w-[80rem]`) for a normal page and `FILL_WRAPPER_CLASS`
  (`mx-auto flex min-h-[32rem] w-full max-w-[80rem] flex-1 flex-col pb-4`) for a fill page. The fade wrapper of a fill page is
  `flex min-h-0 flex-1 flex-col`.
- `min-h-[32rem]` keeps a short screen usable: the page card (`overflow-auto`) scrolls instead of squeezing the page.

Pages that do not set `fill` render as before. The playground uses the same idea with its own header (`docs/playground.md`,
"Templates"): a fill template gets `h-dvh min-h-[40rem]` from its shell.

**Verify.** `pnpm e2e:playground` runs the full-height tests in `playground/e2e/data-table-view.spec.ts` at 1280x800 and 390x844 (the
pagination row is in view, the document does not scroll, the card ends near the bottom of the window) and the short-screen test at
1280x700 (the header and pagination rows stay put while the rows scroll).

## Theme controls

The rail's bottom and the phone panel's bottom both render `ThemeControls`. It has two rows, built on the same pill as the
page links (`railItem.ts`), so they line up with the items above.

- **Switch.** A `role="switch"` button with `aria-checked`, a Lucide `Moon` icon and the label **Dark theme**. Expanded, a
  `toggle toggle-sm` sits at the right. It is `aria-hidden`, `tabIndex -1` and read-only, because the row is the control.
  Collapsed it is the icon alone, with the tooltip **Dark theme**. A click flips within the family: `light` and `dark`,
  `sand` and `sand-dark`. It always stores the flipped theme, so the state survives a reload.
- **Menu.** A button with a Lucide `Palette` icon, `aria-label="Theme"`, `aria-haspopup="menu"` and `aria-expanded`. Expanded,
  its label is `Theme: <name>` (`Theme: Default` with no stored theme). Collapsed, its tooltip is **Theme**. The menu opens
  above the button: `role="menu"`, `absolute bottom-full left-0 mb-2 w-[13.5rem] rounded-2xl bg-base-100 p-2 shadow-lg
  z-[1001]`, with one `input.theme-controller` radio per theme (`name="shell-theme"`). A pick stores the theme and closes the
  menu. It closes on an outside mousedown and on Escape, and Escape returns focus to the button. The Escape is captured on
  window and stopped there, so the phone panel does not also close.
- **Why it is not clipped.** The rail's `nav` has `overflow-hidden` when expanded, but the footer is below the scroll box and
  the menu sits above the footer inside the nav. It fits in both rail widths, and `shell.spec.ts` checks that each radio is
  the element under its own centre. Collapsed, the nav is `overflow-visible` and the menu extends right of the 52px rail.
- **Prefers dark.** With no stored theme the switch shows `prefers-color-scheme`. `usePrefersDark` follows its `change`
  event. The first flip stores the opposite of the effective theme. `isDarkTheme` and `toggleScheme` in `themes.ts` hold
  this rule.
- **Surface and divider.** `light` and `dark` get the shell's `--es-surface` and `--es-divider` from their own tokens in
  `app.css` (see [sand-theme.md](sand-theme.md)). Without them the shell would be transparent on those themes. The
  no-theme case is the default, Sand, so it shares the `sand` tokens (and `sand-dark`'s when the browser prefers dark).

## Build and runtime notes

- The icons come from `lucide-react` (pinned to 1.78.0). Named imports only, so Rollup tree-shakes the rest.
- Full Tailwind class names only: `src/client/**` is the purge scope.
- Prototype.js on the instance replaces `Array.from` and adds to `Array.prototype`, so the shell uses spread and `for...of`
  (`pnpm test` checks this).
- `pnpm check:css` requires `.tooltip-right`, `.tooltip-bottom`, `.bg-es-surface`, `.bg-es-divider` and `.border-es-divider`
  in the built CSS, so a purge regression in the shell fails the check.

## Verify

Run the browser suite. `e2e/shell.spec.ts` has these groups (1440×900 for the rail, 900×800 for the tablet, 390×844 for
the phone):

```sh
export SN_SDK_KEY_SOURCE=env SN_SDK_ENCRYPTION_KEY="$(cat ~/.config/now-sdk/encryption.key)" \
  E2E_CHROMIUM_PATH=~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome
pnpm e2e e2e/shell.spec.ts
```

- **rail:** collapsed is 52px wide. Home is 40×40 at x = 12 with a 9999px radius. The divider is at x = 20 and 25–26.5px
  wide. The card background is `rgb(237, 236, 233)` in `sand`. Expanded is 288px after 400ms, with the card at x = 296.
  The state survives a reload. A 100ms sample is strictly between 52 and 288. Every page has a rail link with one Lucide
  icon. Item positions do not change between the two states. A pick navigates, sets `aria-current`, the h1, and the title.
  The last item is in view on load. Storage that throws still lets the rail expand.
  The theme controls have tooltips when collapsed and the theme menu is fully visible in both rail states.
  Storage that throws still lets the switch flip the theme.
- **rail at 1280×600:** a tip on the last page is inside the viewport, at x ≥ 52, and a tip on Home replaces it on hover.
  A scroll or a pointer leave hides it. A deep link brings the active item inside the scroll box. The footer stays inside
  the viewport, and the box scrolls. Tab order is toggle, Home, then the first Actions items. The scrollbar takes no width.
- **tablet:** the expanded rail stays over the content (the card stays at x = 60), with z-index 9999. A pick collapses it.
- **theme controls:** the menu offers all four themes and a pick applies, stores and survives a reload. Escape and an
  outside click close it, returning focus on Escape. The switch flips within each family and follows
  `prefers-color-scheme` with no stored theme (flipping to `sand` or `sand-dark`). `light` and `dark` get a surface and
  a divider, and with no stored theme the page is Sand, or Sand dark in a dark browser.
- **page header:** on `?component=button` the strip shows the title `Button`, its subtitle and one icon; the tab title is
  `Button · Tailwind CSS + daisyUI showcase`; `main` has one `<h1>` and the first `<h2>` is `About the Button`. Home shows
  the site title in the strip and the tab, and `About this showcase`. A long title (`FAB / Speed Dial`) stays on one line
  inside the 56px strip, and the strip spans the full card: the icon sits at the card's 16px left padding. The Dashboard's override is tested in
  `e2e/dashboard.spec.ts`.
- **phone width:** the rail is hidden. The menu's panel is 312px. It lists Home and every page. The theme controls sit below
  the list, and the switch and the menu work from there. A pick, an overlay click
  and Escape close it. A resize with the rail expanded hides the rail, and the menu closes when the width grows past 768px.
  The header strip's icon starts right of the menu button on the same row, the subtitle is hidden, and the top bar does not
  cover the strip's right end.
- **pages:** `e2e/pages.spec.ts` checks every page at 1280px and 375px, including that the card (`[data-card]`) does not
  scroll sideways.

`pnpm typecheck`, `pnpm test`, `pnpm build && pnpm check:css` and the full `pnpm e2e` also run as part of a change to the
shell. The e2e run starts `pnpm dev` itself. Expected result: every test passes.
