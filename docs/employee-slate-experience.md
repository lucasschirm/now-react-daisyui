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
