# Sand theme

The showcase uses ServiceNow's **Sand** palette (the Next Experience "Lux" look) instead of unrelated daisyUI themes, so
the pages look at home on Next Experience. The app ships four themes: `light` (default), `dark` (used when the browser
prefers dark), `sand` and `sand-dark`. Sand is defined in `src/client/styles/app.css` with two `@plugin "daisyui/theme"`
blocks; `src/client/themes.ts` lists the names and `THEME_LABELS` gives the switcher labels (Light, Dark, Sand, Sand dark).

## Why

- A component showcase is only useful if it looks like the platform it targets. The stock daisyUI themes that the showcase
  used before do not match ServiceNow's colours, radii or contrast.
- Sand is the instance's own UX theme, so the palette comes from the same source Next Experience uses, not from a
  hand-picked look.

## Where the tokens come from

- **Instance UX theme:** `Sand` (`sys_ux_theme` `0280a8833e6543998b24e7dd653a699a`).
- **Styles:** the theme links its styles through the table `m2m_theme_style`. The styles are Colors, Dark, Typography,
  Shape and Form, Spacing, Motion, Imagery and Mobile Colors.
- **Colour records:** the `sys_ux_style` records "Colors" (light) and "Dark" hold `--now-*` tokens. Those tokens refer to
  each other (for example `--now-actionable--primary--background-color` points at a colour scale step), so the values
  are resolved to RGB before they go into the daisyUI theme. The table below records the resolved values.

## Token mapping

Sand light is the "Colors" style. Sand dark is the "Dark" style. Values are RGB.

| daisyUI | Sand light ("Colors" style) | Sand dark ("Dark" style) | ServiceNow token |
|---|---|---|---|
| --color-base-100 | rgb(255 255 255) | rgb(31 31 29) | --now-color_background--primary |
| --color-base-200 | rgb(244 243 241) | rgb(26 25 23) | --now-color_background--secondary |
| --color-base-300 | rgb(233 232 229) | rgb(13 13 12) | --now-color_background--tertiary |
| --color-base-content | rgb(0 0 0) | rgb(233 232 229) | --now-color_text--primary |
| --color-primary | rgb(0 40 60) | rgb(138 159 172) (deviation, see below) | --now-actionable--primary--background-color (light); --now-actionable_link_label--primary--color = --now-color--primary-brand-8 (dark) |
| --color-primary-content | rgb(255 255 255) | rgb(0 40 60) (deviation) | --now-actionable_label--primary--color (light); --now-color--primary-brand-20 (dark) |
| --color-secondary | rgb(228 227 224) | rgb(62 61 59) | --now-actionable--secondary--background-color |
| --color-secondary-content | rgb(0 0 0) | rgb(233 232 229) | --now-actionable_label--secondary--color |
| --color-accent | rgb(134 246 115) | rgb(134 246 115) | --now-color--secondary-brand-10 |
| --color-accent-content | rgb(22 21 19) | rgb(22 21 19) | --now-color--neutral-20 (light) |
| --color-neutral | rgb(42 42 39) | rgb(216 215 212) | --now-color--neutral-18 / dark focus ring (--now-color--neutral-7) |
| --color-neutral-content | rgb(249 248 246) | rgb(31 31 29) | --now-color--neutral-1 / dark background primary |
| --color-info | rgb(39 114 234) | rgb(122 163 227) | --now-color_alert--info-2 / dark info-3 |
| --color-info-content | rgb(255 255 255) | rgb(14 35 67) | white / dark info-0 |
| --color-success | rgb(13 135 91) | rgb(39 182 130) | --now-color_alert--positive-2 / dark positive-3 |
| --color-success-content | rgb(255 255 255) | rgb(9 40 29) | white / dark positive-0 |
| --color-warning | rgb(200 173 66) | rgb(188 159 40) | --now-color_alert--warning-1 / dark warning-3 |
| --color-warning-content | rgb(40 33 8) | rgb(41 35 9) | warning-5 / dark warning-0 |
| --color-error | rgb(233 30 30) | rgb(229 135 135) | --now-color_alert--critical-2 / dark critical-3 |
| --color-error-content | rgb(255 255 255) | rgb(69 15 15) | white / dark critical-0 |
| --radius-selector | 0.5rem | 0.5rem | --now-actionable--border-radius (8px) |
| --radius-field | 0.5rem | 0.5rem | --now-form-control--border-radius (8px) |
| --radius-box | 2rem | 2rem | --now-card--border-radius / --now-container--border-radius (32px) |
| --size-selector | 0.25rem | 0.25rem | daisyUI default |
| --size-field | 0.25rem | 0.25rem | daisyUI default |
| --border | 1px | 1px | --now-actionable--border-width (1px) |
| --depth | 0 | 0 | flat (Sand uses no gradients) |
| --noise | 0 | 0 | |

`color-scheme` is `light` for `sand` and `dark` for `sand-dark`, so native controls and scrollbars match the theme.

## Deviations

- **sand-dark `--color-primary` and `--color-primary-content`.** The table's dark values are Sand's dark actionable
  background, rgb(10 49 70), and its label, white. daisyUI uses `primary` both as a fill (`btn-primary`) and as a
  foreground (`btn-outline`, `btn-soft`, `btn-dash`, `link-primary`, and the outline borders). As a foreground,
  rgb(10 49 70) has too little contrast on the dark base rgb(31 31 29), so those buttons and links were nearly invisible.
  Sand dark therefore maps `primary` to the dark-mode interactive foreground,
  `--now-actionable_link_label--primary--color` = rgb(138 159 172) (`--now-color--primary-brand-8`), and `primary-content`
  to `--now-color--primary-brand-20`, rgb(0 40 60). A filled `btn-primary` is now grey-blue with dark text. The light
  theme is unchanged. Sand's own dark actionable background is still available as a token if a fill needs it.

## Page background and text

The ServiceNow platform stylesheet (loaded by `<sdk:now-ux-globals>`) sets `html, body` to
`background-color: RGB(var(--now-color_background--primary, 255, 255, 255))` and a text colour from `--now-color_text--primary`,
with white and dark-teal fallbacks. The platform's tokens follow the platform's own theme, not the daisyUI `data-theme`,
so a dark daisyUI theme showed a white page with dark text. `app.css` therefore sets `:root, :root > body` to
`background-color: var(--color-base-100)` and `color: var(--color-base-content)`. Those selectors are more specific than
the platform's `html, body`, so the rule wins whichever stylesheet loads last.
Without it, `sand-dark` and the stock `dark` theme are unreadable.

## Not mapped

- **Fonts.** Sand's font is `'ServiceNow Sans', sans-serif` (`--now-font-family`). It is a theme asset on the instance,
  not part of a daisyUI theme, so the showcase keeps the system font stack. Adding the font is out of scope.
- **Spacing and motion.** The Spacing and Motion styles are not mapped. daisyUI's own size and animation defaults apply.
- **Imagery and mobile colours.** Not used by the showcase.

## Re-deriving or adjusting

1. On the instance, open the `Sand` UX theme and its linked styles (`m2m_theme_style`). Read the `--now-*` tokens from
   "Colors" and "Dark", resolving any references to their final RGB values.
2. Fill in the table above, one row per daisyUI variable, using the token column as the source.
3. Put the values in the two `@plugin "daisyui/theme"` blocks in `src/client/styles/app.css`. Keep the names `sand` and `sand-dark`. Keep the `:root, :root > body` rule after them (see Page background and text).
4. Run `pnpm build && pnpm check:css`. The check fails if a theme is missing from the generated CSS.
5. Check contrast on the component pages in both themes. `btn-primary` should read as `--color-primary`, and
   the page background as `--color-base-100`.

To add a theme, add its `@plugin "daisyui/theme"` block, then add its name to `themes` and `THEME_LABELS` in
`src/client/themes.ts`, and to `THEMES` in `scripts/check-css.mjs`. The `Record<Theme, string>` type makes the
label a compile error if it is missing.
