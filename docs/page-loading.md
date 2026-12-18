# Page loading: preload, loading overlay and the server-rendered theme

The showcase page used to appear half-styled and then fix itself. Now it shows a loading overlay at once. The stylesheet
and the vendor JavaScript download together with the HTML. The overlay fades out once the page is styled and rendered, in
the user's saved theme. This doc explains why each part is shaped the way it is, and how to verify it.

## Why

### What was wrong

Measured on dev517898 on 2026-12-17, with headless Chromium at 1280×800, an empty browser cache and a warm server:

| Time | What happened |
|---|---|
| 241 ms | The HTML arrives. The page stays blank white until React renders. |
| 689 ms | `main.jsdbx` and the vendor chunks have arrived. They cannot run yet: module scripts run in document order, and the platform's `library-uxf` module script comes first. Its chain of about 18 scripts ends at about 861 ms. |
| 900 ms | `main.jsdbx` runs. The SDK's Sass step does not put the stylesheet in the HTML: the bundle adds the `<link>` itself (`insertStyle(url, "link")`, in `@servicenow/isomorphic-rollup/src/sass/insertStyle.ts`), so the CSS download only starts now. |
| 916 ms | React renders. |
| 940 ms | First contentful paint, **unstyled**: plain HTML links and lists. |
| 969 ms | Tailwind is applied. The request takes only 66 ms. |
| ~970–1350 ms | **CSS transitions run from the unstyled look.** daisyUI's `transition` utilities animate link and border colours from the unstyled values (blue `currentColor`) to the styled ones. |

The theme had its own flash. `ThemeProvider` applied the saved theme from `localStorage` in an effect, after the first
paint. The theme was also kept per browser, so it did not follow the user.

### Constraints found along the way

- **The loader must be HTML, not React.** React is part of the JavaScript the page is waiting for, so a React loading
  component would appear only once most of the wait is over. The overlay is plain HTML in `index.html`, with its own
  inline `<style>` (Tailwind is not loaded yet).
- **The page is XML.** The SDK serializes `index.html` as XML, and the instance processes it with Jelly. Inline
  `<style>` and the Jelly script must not contain `<` or `&`. A raw `&` in an attribute is fine: the Fluent step writes
  it as `$[AMP]`.
- **The stylesheet URL has a build hash** (`/uxta/<id>.assetx?path=generated/tailwind.css&v=<hash>`). The preload must
  use the exact URL, or the browser downloads the file twice. The URL is therefore read from the bundle at build time.
- **The vendor chunks are renamed late.** The SDK's Rollup wrapper renames `vendor-*--<tag>` to `vendor-*--<contenthash>`
  in its own `generateBundle`, after the plugins in `now.prebuild.mjs` have run (`extractLargeModules` in
  `isomorphic-rollup/src/rollup/index.ts`). The preload step therefore runs in `writeBundle` and rewrites the written file.
- **`<link rel="preload">` is "not supported"** according to `sdk/docs/guides/ui-page-patterns-guide.md`. That refers to
  the SDK bundler, which does not follow preload links. Here the link is written after bundling, with a fixed URL. On the
  instance it is served unchanged, and the browser reuses the response: one request per file, checked with a HAR.
- **`async` on the entry script exposed a platform bug.** The SDK starts every chunk with `window.process={versions:null}`.
  The platform's `ui-mega` library reads `globalThis.process.env.NODE_ENV` whenever `process` exists, and threw a
  `TypeError` once our code ran first. `src/client/loading/processShim.ts` adds the `env` that `ui-mega` expects.
- **`UiPage.processingScript` runs only on form submit**, not when the page loads (`sdk/docs/api/uipage-api.md`). A
  `<g2:evaluate>` block in the HTML is the way to run server script on render.
- **The SDK guides say not to use Jelly in a React UI page** (`ui-page-patterns-guide.md`, "No Jelly"). The reason is
  the dev server, which serves `index.html` raw. The SDK's own `<sdk:now-ux-globals>` expands to `<g:requires>` and
  `$[…]` Jelly, so Jelly works on the instance. The dev case is handled with a REST fallback (below).
- **Jelly renders a null value as `data-theme="null"`**, not as a missing attribute. daisyUI follows the browser's
  light/dark setting (Sand, or Sand dark) only when there is no `data-theme`, so the client removes any value that is not a known theme.
- **`now-sdk install` (`pnpm run deploy`) does not build.** It installs whatever is in `dist/`, so run `pnpm build` first.

### Alternatives considered

| Approach | Why it was not used |
|---|---|
| A render-blocking `<link rel="stylesheet">` in `<head>` | No unstyled frame, but a blank screen with no loader until the CSS arrives. |
| An overlay plus waiting for the SDK's own link, with no preload | Fixes the look, but the CSS still starts downloading after all the JavaScript. |
| The theme in `localStorage` plus an inline `<head>` script | Small, but the theme stays per browser, and it adds inline JavaScript. The user asked for a ServiceNow user preference. |
| The preference fetched over REST at startup only | Every load waits for an extra round trip behind the overlay. Kept only as the dev fallback. |
| Saving with the Table API on `sys_user_preference` | Needs a lookup before each write, depends on that table's ACLs, and cannot enforce the allowlist. |
| Mangling variable names when minifying, and lazy-loading the component pages | Measured, and left for later. Mangling saves about 37 KB gzipped, but the SDK turns it off on purpose. Lazy-loading adds a request per page. |
| Dropping `<sdk:now-ux-globals>` | The app does not use most of it, but it provides `g_ck` for the REST API, Prototype and GlideUser, and the SDK requires it. `async` gets most of the gain. |

## How

### Build: preload links (`now.preload.mjs`)

`preloadAssetsPlugin({ scope })` is the last plugin in `now.prebuild.mjs` (build only; the dev hook does not use it). In
`writeBundle` it:

1. finds the stylesheet URL in the entry chunk (`findStylesheetUrl`), and fails the build if there is none;
2. lists the entry chunk's sibling imports, which are the vendor chunks (`findSiblingImports`);
3. inserts, as the first children of `<head>` in `dist/static/index.html` (`addPreloadLinks`):
   - `<link rel="preload" href="/uxta/…tailwind.css&v=…" as="style"/>`
   - `<link rel="modulepreload" href="/uxasset/externals/x_2350307_twdaisy/vendor-…jsdbx"/>`, one per vendor chunk.

The Fluent step then copies the HTML into `dist/app/update/sys_ui_page_*.xml`, with `&` written as `$[AMP]`.

### Page: `src/client/index.html`

- A `<g2:evaluate var="jvar_theme">` block before `<html>` reads `gs.getUser().getPreference('x_2350307_twdaisy.theme')`.
  It returns the value only if it is one of the four themes, otherwise `null`.
- `<html data-theme="$[jvar_theme]" class="app-loading">`.
- The overlay `<div id="app-loader" role="progressbar" aria-label="Loading the showcase">` is an indeterminate progress
  bar with a spinner. `role="status"` was not used: a live region whose text is there from the start is never announced.
  `<div id="root" inert>` keeps keyboard and screen-reader users out of the page while it is covered. `revealPage`
  removes `inert`. The overlay's inline styles cover:
  - the colours for each theme, and the browser's preference when there is no theme. They are copied from each theme's
    page surface (`--es-surface`), so keep them in step when a surface changes;
  - a spinner that appears only after 150 ms, so cached loads do not flicker;
  - a 250 ms fade, removed under `prefers-reduced-motion`;
  - `app-loader-expire`, a CSS animation that hides the overlay after 12 s. It needs no script, so a page whose
    JavaScript never runs (a vendor chunk that fails, a module that throws) is not covered for ever. Its keyframes set
    the values at both `from` and `to`: with only `to`, Chromium kept `visibility: visible`.
- `html.app-loading *:not(.app-loader, .app-loader *) { transition: none !important; }` stops the first-load transitions.
- `<script … type="module" async="async">`: the app runs as soon as its own files are in, without waiting for the
  platform's module scripts.

### Client

- **`src/client/main.tsx`** runs `completeProcessShim()`, waits for `#root` to be parsed (`whenDocumentParsed`), resolves
  the initial theme, and renders. In parallel it waits for both the stylesheet (`whenStylesApplied`) and React's first
  commit (`<FirstCommit>`), each with a 10 s limit, then calls `revealPage()`.
- **`src/client/loading/pageReveal.ts`**:
  - `whenStylesApplied` finds the stylesheet with `link[rel="stylesheet"][href*="generated/tailwind.css"]`.
    `rel="stylesheet"` matters, because the preload has the same href and never gets a `.sheet`. It resolves on `load`,
    on `error`, or at the time limit, with a `console.warn` in the last two cases.
  - `revealPage` reads layout (so styles are computed while transitions are still off), removes `app-loading`, then in
    the next frame adds `app-loader--done` to fade out, and removes the overlay on `transitionend`, with a 400 ms timer
    as a backstop.
- **`src/client/loading/FirstCommit.tsx`** signals React's first commit, so the overlay never fades onto an empty `#root`.
- **`src/client/loading/processShim.ts`**: see "Constraints".
- **`src/client/themePreference.ts`**:
  - `resolveInitialTheme()` keeps a valid server-rendered theme. It removes any other value. When the value is the
    unrendered `$[jvar_theme]` (dev server), it fetches the theme with `GET`.
  - `saveThemePreference()` sends a `PUT`, with the `X-UserToken` header (`window.g_ck`) when there is one, and
    `keepalive`, so the save completes when the user leaves the page right after a pick.
- **`src/client/components/ThemeProvider.tsx`** takes `initialTheme`. `setTheme` applies the theme at once, then saves it.
  Saves run one after another, and a failed save is logged; the theme still applies for the page view.

### Server: the theme REST API (`src/fluent/rest/theme-preference.now.ts`)

A scripted REST API in the scope:

| Request | Result |
|---|---|
| `GET /api/x_2350307_twdaisy/theme` | `{ "result": { "theme": "dark" } }`, or `null` |
| `PUT` with `{ "theme": "sand" }` | Saves it with `gs.getUser().savePreference`. |
| `PUT` with `{ "theme": "" }` | Clears it. |
| `PUT` with an unknown theme, or a body that is not JSON | HTTP 400. |

The theme list appears three times: `themes.ts`, the Jelly block and the REST API. They cannot import each other, so
`scripts/check-source.mjs` (`pnpm test`) fails when the three differ.

### Dev server

`pnpm dev` serves `index.html` without Jelly, so `<html>` arrives with the literal `$[jvar_theme]`. The client removes it
and fetches the theme through the dev server's `/api` proxy. The overlay and the gate work the same way as on the
instance. There is no preload: the dev hook does not use `preloadAssetsPlugin`.

### Tests

- **`pnpm test`:**
  - `scripts/test-preload.mjs` covers `addPreloadLinks`, `findStylesheetUrl` and `findSiblingImports`;
  - `scripts/check-source.mjs` checks that the three theme lists match.
- **`pnpm check:css`:**
  - `dist/static/index.html` preloads the exact stylesheet URL in `main.jsdbx`, and modulepreloads `vendor-react-dom`;
  - the shipped `sys_ui_page_*.xml` carries the same preload with `$[AMP]`.
- **`pnpm e2e`:**
  - `e2e/loading.spec.ts` records every animation frame and fails on any frame that shows React content while neither
    styled nor covered. It also checks:
    - that no frame shows an empty `#root` after the fade starts;
    - that no CSS transition runs after the reveal. The stylesheet is held back 1.5 s so React commits first. With the
      `html.app-loading` guard removed, this test fails with hundreds of running transitions (654 on the instance);
    - that the theme is set before the reveal;
    - the progress-bar role and `inert` while loading.

    It also covers the dev REST fallback, the `PUT` on a theme pick, the error, timeout and no-JavaScript fallbacks,
    and reduced motion.
  - The theme is a preference shared by every test (one user, four workers), so `e2e/themePreference.ts` mocks it per test.
  - `e2e/runtime.spec.ts` (instance only) checks the preloads, one download per file, no page errors from the platform
    scripts, the overlay clearing well before the limit, and the real preference round trip (saved, rendered as
    `data-theme`, `null` when cleared, 400 for an unknown theme), restoring the user's own value afterwards.

## Verify

```sh
pnpm typecheck && pnpm test          # test-preload: 9 cases; check-source: theme lists match
pnpm build && pnpm check:css         # "preload links present"
pnpm run deploy                      # after pnpm build; then open https://<instance>/cache.do as admin
pnpm e2e                             # dev server: every test passes; the 6 instance-only tests are skipped
E2E_BASE_URL='https://<instance>/x_2350307_twdaisy_showcase.do' E2E_USER=… E2E_PASSWORD=… pnpm e2e   # 263 passed, 1 skipped
```

In devtools on the instance, the Network panel shows the `.assetx` request and the vendor chunks starting with
`main.jsdbx`, right after the HTML, and each file requested once.

Measured after the change (2026-12-17, same instance and setup as above, warm server):

| | Before | After |
|---|---|---|
| Tailwind CSS ready | 969 ms | 298 ms |
| React content | 916 ms | 591 ms |
| Stylesheet applied when React first renders | no | yes |
| First-load CSS transitions | yes | no |
| Requests per file | one | one |

The page still cannot paint before about 520 ms, because the platform's theme stylesheet from `<sdk:now-ux-globals>`
blocks rendering. The overlay appears with the first paint.

Right after `cache.do`, the server is slow to serve the files the first time (2.2 s for the HTML, up to 1.5 s per
script). That dominates the cold load, and preloading cannot fix it.
