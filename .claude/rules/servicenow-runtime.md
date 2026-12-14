---
paths:
  - "src/client/**/*"
---

<!-- Moved here from the two "ServiceNow runtime rule" bullets in CLAUDE.md. Background: docs/tailwind-daisyui-integration.md, "ServiceNow page runtime quirks". -->

# ServiceNow page runtime

The UI page runs inside a ServiceNow instance, with Prototype.js 1.7.3, the platform's global CSS, and quirks mode. Code that works on the dev server can break there.

## JavaScript

- Never write `Array.from(`; Prototype.js replaces it and ignores the map function. Use `[...Array(n).keys()].map(...)` for a range and spread for an iterable (`[...files]`).
- Never write a `for (… in …)` loop; Prototype.js adds enumerable methods to `Array.prototype`. Use `for…of`, `Object.keys(obj)` or an array method.
- `pnpm test` runs `scripts/check-source.mjs`, which fails on both; fix the code, never the scan.

## Page and CSS

- Never add a doctype to `index.html`; ServiceNow UI pages do not allow one, so the page runs in quirks mode.
- Keep `cssCompatPlugin()` first in both plugin lists (`now.prebuild.mjs`, `now.dev.mjs`); it rewrites `:hover`/`:active` for quirks mode and `var()` math for Sass.
- Keep the one unlayered `:root, :root > body` rule in `app.css` after the theme blocks; the platform's unlayered `html, body` CSS paints the page white otherwise.
- Expect the `/uxta/` stylesheet to land after React's first render; re-run layout measurements when it applies (a `ResizeObserver`), never only once on mount.

## Routing

- Use query strings only (`?component=<slug>`); never a hash route, because hash routes break inside the Polaris iframe.
