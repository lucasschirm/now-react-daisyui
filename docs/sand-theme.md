# Sand theme

The showcase's `sand` and `sand-dark` themes use the colours of ServiceNow's Lux (AIUX) Employee Slate experience, so the
pages look at home on the new experience. The app ships four themes: `sand` (the default), `sand-dark` (the default when
the browser prefers dark), `light` and `dark`. Sand is defined in `src/client/styles/app.css` with two `@plugin "daisyui/theme"`
blocks; `src/client/themes.ts` lists the names and `THEME_LABELS` gives the switcher labels (Light, Dark, Sand, Sand dark).

## Source

Employee Slate (instance experience `/aiux/employeeslate`), captured 2026-12-13 from runtime values. The values come from
the running page, not from the instance's theme records, because the AIUX loader builds the palette at runtime from the
theme seeds: primary `#004761`, accent `#63DF4E` and neutral `#f8f7f4`. Reading the seeds would not give the colours the
user sees. See `docs/showcase-shell.md` for why the capture was needed.

The capture also records the font, `ServiceNow Sans`, with a system fallback. It is not added to the showcase: a font is
an asset, not a daisyUI theme value, and it is out of scope here.

## Tokens

Values are hex, verbatim from the capture. The previous value is the classic `sys_ux_theme` Sand palette that these
blocks held before this change (see History). Light is `sand`, dark is `sand-dark`.

| daisyUI variable | light (`sand`) | dark (`sand-dark`) | previous value (`sand` / `sand-dark`) |
|---|---|---|---|
| --color-base-100 | #ffffff | #0d0d0c | rgb(255 255 255) / rgb(31 31 29) |
| --color-base-200 | #f4f3f0 | #1a1917 | rgb(244 243 241) / rgb(26 25 23) |
| --color-base-300 | #edece9 | #1f1f1d | rgb(233 232 229) / rgb(13 13 12) |
| --color-base-content | #000000 | #e8e7e5 | rgb(0 0 0) / rgb(233 232 229) |
| --color-primary | #0e4e69 | #0b4d67 | rgb(0 40 60) / rgb(138 159 172) |
| --color-primary-content | #ffffff | #ffffff | rgb(255 255 255) / rgb(0 40 60) |
| --color-secondary | #e3e2df | #282725 | rgb(228 227 224) / rgb(62 61 59) |
| --color-secondary-content | #343331 | #d0cfcd | rgb(0 0 0) / rgb(233 232 229) |
| --color-accent | #68e353 | #69e454 | rgb(134 246 115) / rgb(134 246 115) |
| --color-accent-content | #000000 | #000000 | rgb(22 21 19) / rgb(22 21 19) |
| --color-neutral | #171614 | #d0cfcd | rgb(42 42 39) / rgb(216 215 212) |
| --color-neutral-content | #ffffff | #1f1f1d | rgb(249 248 246) / rgb(31 31 29) |
| --color-info | #2a6edc | #347bed | rgb(39 114 234) / rgb(122 163 227) |
| --color-info-content | #f4f9ff | #011335 | rgb(255 255 255) / rgb(14 35 67) |
| --color-success | #00834f | #009159 | rgb(13 135 91) / rgb(39 182 130) |
| --color-success-content | #f1fcf5 | #00180a | rgb(255 255 255) / rgb(9 40 29) |
| --color-warning | #8d6e00 | #9c7a00 | rgb(200 173 66) / rgb(188 159 40) |
| --color-warning-content | #fffbc9 | #1b1300 | rgb(40 33 8) / rgb(41 35 9) |
| --color-error | #e2161c | #f22e2b | rgb(233 30 30) / rgb(229 135 135) |
| --color-error-content | #fff7f6 | #340000 | rgb(255 255 255) / rgb(69 15 15) |
| --radius-selector | 0.5rem | 0.5rem | 0.5rem / 0.5rem |
| --radius-field | 0.75rem | 0.75rem | 0.5rem / 0.5rem |
| --radius-box | 2rem | 2rem | 2rem / 2rem |
| --size-selector | 0.25rem | 0.25rem | 0.25rem / 0.25rem |
| --size-field | 0.25rem | 0.25rem | 0.25rem / 0.25rem |
| --border | 1px | 1px | 1px / 1px |
| --depth | 0 | 0 | 0 / 0 |
| --noise | 0 | 0 | 0 / 0 |

Two more variables are set per theme in a `@layer base` block after the theme blocks. They are the surface and divider of
the shell, described in `docs/showcase-shell.md`. For `sand` and `sand-dark` they are the Employee Slate values daisyUI has
no variable for. The plain themes take them from their own tokens, so the shell is never transparent:

| variable | sand | sand-dark | light | dark | no `data-theme` |
|---|---|---|---|---|---|
| --es-surface | #edece9 | #0d0d0c | `--color-base-300` | `--color-base-100` | the same as `sand` (`sand-dark` under `prefers-color-scheme: dark`) |
| --es-card | #ffffff | `color-mix(in oklab, --color-base-content 10%, --color-base-100)` | `--color-base-100` | the same as `dark` | the same as `sand` (`sand-dark` under `prefers-color-scheme: dark`) |
| --es-divider | #c2c1be | #3e3e3b | `color-mix(in oklab, --color-base-content 20%, --color-base-100)` | the same | the same as `sand` (`sand-dark` under `prefers-color-scheme: dark`) |
| --es-item | `--color-secondary` | `--color-secondary` | `color-mix(in oklab, --color-base-content 10%, transparent)` | the same | the same as `sand` (`sand-dark` under `prefers-color-scheme: dark`) |
| --es-item-content | `--color-secondary-content` | `--color-secondary-content` | `--color-base-content` | the same | the same as `sand` (`sand-dark` under `prefers-color-scheme: dark`) |

`--es-item` is the rail's active and hover pill. `sand` keeps daisyUI's `secondary`, which is the Employee Slate grey. The plain
themes use a neutral mix instead, because their `secondary` is saturated pink.

The surface follows `sand-dark`'s rule: it equals the theme's base-100 in dark, and base-300 in light, which is the grey
step behind the white demo cards. The divider mixes 20% of the content colour into base-100.

`color-scheme` is `light` for `sand` and `dark` for `sand-dark`, so native controls and scrollbars match the theme.

## Contrast notes

- **sand-dark `--color-primary` on `--color-base-100`.** `#0b4d67` on `#0d0d0c` is about 2.1:1, below the 3:1 that WCAG
  asks for a non-text foreground. It is kept verbatim because it is what Employee Slate ships. Buttons use
  `--color-primary-content` (`#ffffff`, about 9:1 on `#0b4d67`) as their text, so a filled `btn-primary` reads correctly.
  Do not use `primary` as a foreground colour (for example `btn-outline` or `link-primary`) in `sand-dark`.
- **sand `--color-primary` on `--color-base-100`.** `#0e4e69` on white is well above 3:1.

### Neutral in the dark themes

**Why.** daisyUI's built-in `dark` theme sets `--color-neutral` to `oklch(14% 0.005 285.823)`, almost black, on a
`--color-base-100` of `oklch(25.33% 0.016 252.42)`. Anything that draws `neutral` as a foreground on the page was
unreadable in `dark`, and with no theme when the browser prefers dark. The Dashboard's "4 - Low" priority badge
(`badge badge-neutral badge-soft`, `src/client/pages/samples/dashboard/badges.ts`) showed near-black text on a dark chip.
`badge-soft` uses `neutral` as its text colour and 8% of it over `base-100` as its background. `link-neutral`,
`status-neutral` and the neutral input, textarea and radio borders had the same problem. `sand-dark` already had it
right: its `neutral` is the light tone (`#d0cfcd`) and `neutral-content` the dark one (`#1f1f1d`).

**How.** `app.css` changes the built-in `dark` theme with a `@plugin "daisyui/theme" { name: "dark"; … }` block. The
block swaps dark's own two values: `--color-neutral` becomes `oklch(92% 0.004 286.32)` (dark's old `neutral-content`)
and `--color-neutral-content` becomes `oklch(14% 0.005 285.823)` (dark's old `neutral`). daisyUI keeps every other
`dark` value. (The block used to set `prefersdark: true`; since Sand became the default, `sand-dark` is the theme for a
dark browser with no saved theme, and `dark` applies only when picked. See "Default theme".) Filled `neutral` surfaces (`bg-neutral text-neutral-content`, `btn-neutral`, the rail
tooltip) become a light chip with dark text in `dark`, as they already were in `sand-dark`.

Alternatives considered and rejected:
- **Changing the badge's classes.** That fixes one badge and leaves every other `neutral` foreground broken.
- **A badge-only CSS rule.** It would hide a theme problem in a component rule.

**Verified** on the instance (2026-12-17). The "4 - Low" badge has a contrast of 10.5:1 in `dark` (text
`rgb(228 228 231)` on `rgb(42 48 55)`), 11.3:1 in `sand-dark` and 16.2:1 in `light`. `pnpm e2e` checks it in all four
themes (`e2e/dashboard.spec.ts`, "the Low priority badge is readable in every theme").

## Default theme

**Why.** The showcase is meant to look like ServiceNow's Employee Slate, so a user who has never picked a theme gets Sand,
not daisyUI's stock light theme. `light` and `dark` stay available in the theme menu.

**How.**
- `app.css`: the `sand` block has `default: true` and the `sand-dark` block has `prefersdark: true`. The built-in themes
  are listed without flags (`themes: light, dark;`), and the `dark` override block no longer sets `prefersdark`. daisyUI
  then writes Sand's variables on `:where(:root)`, which has no specificity, so a picked `data-theme` (light, dark,
  sand-dark) always wins. Sand dark's are in `@media (prefers-color-scheme: dark) { :root:not([data-theme]) }`.
- `app.css`, shell tokens: `:root:not([data-theme])` shares the `sand` rule (`--es-surface`, `--es-card`, `--es-divider`,
  `--es-item`), and its copy under `prefers-color-scheme: dark` has the `sand-dark` values.
- `index.html`, the loading overlay: the base `.app-loader` rule has Sand's surface and primary; `light` has its own rule
  now; the no-theme rule under `prefers-color-scheme: dark` has Sand dark's colours. The overlay therefore matches the
  page it uncovers, with no flash.
- `themes.ts`: with no saved theme, the light/dark switch flips to `sand` or `sand-dark` (the other half of the family
  on screen), and that becomes the saved preference.
- A saved preference always wins over the default. The no-theme path only applies to a user who has never picked a theme
  (and to a saved value that is not a known theme).

**Verify.** `e2e/shell.spec.ts` "with no saved theme a light browser gets sand" and "…a dark browser gets sand-dark"
check that the page has no `data-theme`, that `bg-primary` and `bg-base-100` resolve to Sand's (or Sand dark's) colours,
the page card's surface, and the switch's state. "the switch follows prefers-color-scheme with no stored theme" checks
the flip saves `sand`. `e2e/loading.spec.ts` checks the overlay colours with no theme (light and dark browser) and with a
saved `light`.

## Page background and text

The ServiceNow platform stylesheet (loaded by `<sdk:now-ux-globals>`) sets `html, body` to
`background-color: RGB(var(--now-color_background--primary, 255, 255, 255))` and a text colour from `--now-color_text--primary`,
with white and dark-teal fallbacks. The platform's tokens follow the platform's own theme, not the daisyUI `data-theme`,
so a dark daisyUI theme showed a white page with dark text. `app.css` therefore sets `:root, :root > body` to
`background-color: var(--color-base-100)` and `color: var(--color-base-content)`. Those selectors are more specific than
the platform's `html, body`, so the rule wins whichever stylesheet loads last.
Without it, `sand-dark` and the stock `dark` theme are unreadable.

## Not mapped

- **Fonts.** See Source. The showcase keeps the system font stack.
- **Spacing and motion.** Not mapped. daisyUI's own size and animation defaults apply.
- **Imagery and mobile colours.** Not used by the showcase.

## History

The first Sand palette was derived from the classic Sand UX theme on the instance (`sys_ux_theme`
`0280a8833e6543998b24e7dd653a699a`), by resolving its `--now-*` colour tokens from the "Colors" (light) and "Dark" styles
to RGB. Those are the previous values in the table above. Sand dark had a deviation: its `primary` was set to a
foreground colour (`rgb(138 159 172)`) because the platform's dark actionable background was too dark to use as a
foreground. Employee Slate's own values replace both palettes, so that deviation no longer applies.

## Re-capturing or adjusting

1. Open `/aiux/employeeslate` on an instance that has Employee Slate, and read the computed values of the palette's CSS
   variables at runtime (not the theme records, which the loader does not use for these colours).
2. Fill in the table above, one row per daisyUI variable, and the two `--es-*` rows.
3. Put the values in the two `@plugin "daisyui/theme"` blocks and the `@layer base` block in `src/client/styles/app.css`.
   Keep the names `sand` and `sand-dark`. Keep the `:root, :root > body` rule after them (see Page background and text).
4. Run `pnpm build && pnpm check:css`. The check fails if a theme is missing from the generated CSS.
5. Check contrast on the component pages in both themes. `btn-primary` should read as `--color-primary`, and
   the page background as `--color-base-100`.

To add a theme, add its `@plugin "daisyui/theme"` block, then add its name to `themes` and `THEME_LABELS` in
`src/client/themes.ts`, and to `THEMES` in `scripts/check-css.mjs`. The `Record<Theme, string>` type makes the
label a compile error if it is missing.
