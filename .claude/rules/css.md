---
paths:
  - "src/client/styles/**/*.css"
  - "scripts/check-css.mjs"
---

<!-- Owner of: what goes in the CSS source. Which class to pick in a component lives in styling.md. -->

# CSS source (`src/client/styles/app.css`)

- Keep `app.css` the only CSS source with styles of its own; never add another stylesheet, because `main.tsx` imports only the generated output of this one.
- `playground/styles/playground.css` only imports `app.css` and adds `@source` lines for `playground/`; it must not hold styles of its own (`docs/playground.md`).
- Add a design value as a token first: a CSS variable per theme in `@layer base`, exposed through `@theme inline` as `--color-*`, then use it as a utility (`bg-es-surface`). Follow the `--es-*` tokens as the example.
- Give every new theme variable a value for all four themes: `sand` (with `:root:not([data-theme])`, because Sand is the default), `sand-dark` (with the no-theme rule under `prefers-color-scheme: dark`), `light` and `dark`.
- Derive values from daisyUI variables (`var(--color-base-content)`, `color-mix(in oklab, …)`) instead of new literals, except for the Sand palette, which is pinned to ServiceNow's values (`docs/sand-theme.md`).
- Use `@utility` for a reusable multi-property pattern that utilities cannot express; never write a plain class selector (`.my-card { … }`) for it.
- Keep `@apply` inside `@utility` blocks only; in components, write the utilities in `className`.
- Keep the unlayered `:root, :root > body` rule after the theme blocks; moving it into a layer or above them lets the platform's white `html, body` win (see `servicenow-runtime.md`).
- Write `var()` fallbacks without bare math (`var(--x, 1rem + 2px)` breaks the Sass step); wrap the math in `calc()`.
- Add the selector to `REQUIRED_CLASSES` in `scripts/check-css.mjs` when a page depends on a daisyUI class that no other check covers.
- Run `pnpm build && pnpm check:css` after every change here; it fails on a missing required class or unminified output.
- After a CSS change is deployed, open `<instance>/cache.do` as admin; `/uxta/` keeps serving the old stylesheet until then.
