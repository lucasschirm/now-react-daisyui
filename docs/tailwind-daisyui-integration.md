# Tailwind CSS + daisyUI integration

This is the build integration for a now-sdk React app. It explains why the pipeline is shaped the way it is, and how to run it, check it and copy it.

## Why

**The SDK preset has no PostCSS step.** `servicenowFrontEndPlugins` compiles imported `.css` files with its bundled Sass plugin, in plain-CSS mode. It does not run PostCSS, so Tailwind's `@import "tailwindcss"` and `@plugin` directives are never processed. Tailwind therefore runs as a separate step before Rollup, using the Tailwind CLI, and writes plain CSS to a file that Rollup reads.

**`<link>` tags are not bundled.** The SDK's UI page plugin follows only `<script src>` entries in the HTML. A `<link rel="stylesheet">` is left as-is and the CSS never reaches the instance. The generated CSS is therefore imported from JavaScript (`src/client/main.tsx`), so Rollup bundles it.

**Sass re-expands CSS, so minification runs after the preset.** Tailwind 4 output survives the Sass pass (`@layer`, `@property`, `oklch()` and nested `@media` all stay valid), but Sass re-expands it into readable form and hoists nested `@media`. The preset exposes no Sass options. A small Rollup plugin, `minifyCssPlugin()`, therefore runs after `servicenowFrontEndPlugins(...)` and minifies every emitted `.css` asset with lightningcss.

**Sass rejects math inside a `var()` fallback.** The Sass plugin parses CSS in plain-CSS mode, and that mode does not allow operators outside `calc()`. daisyUI's file-input rule contains `var(--join-ss,var(--radius-field) - var(--border))`, and the build fails with "Operators aren't allowed in plain CSS". `cssCompatPlugin()` (in `now.tailwind.mjs`) rewrites such fallbacks to `var(--join-ss,calc(var(--radius-field) - var(--border)))` before Sass runs. The two forms are equivalent CSS: `var()` is substituted as text, so the fallback evaluates the same way inside `calc()`.

**Packaging depends on size.** The Sass plugin extracts any stylesheet over **14,336 characters** (`14 * 1024`, see `fileContent.length > 14 * 1024` in `node_modules/@servicenow/isomorphic-rollup/src/servicenow/react-plugins.ts`) into a separate file. It is registered as a `sys_ux_theme_asset` and served from `/uxta/<id>.assetx`. Smaller CSS is inlined into the JavaScript bundle. Both are packaged in scope. A Tailwind + daisyUI build is expected to exceed the threshold. The full showcase in this example is about 259 KB minified, so it is extracted.

**Rejected alternatives.**

| # | Approach | Why it was rejected |
|---|---|---|
| 1 | **Tailwind CLI from the prebuild and dev hooks** (chosen) | Easiest to read and copy. This is how Tailwind documents its own use. Costs one child process. |
| 2 | Tailwind Node API (`@tailwindcss/node` with the oxide scanner), called in-process from the hooks | No child process, but the APIs are little documented and change between releases. Bad for an example people copy. |
| 3 | A custom Rollup plugin that runs Tailwind on CSS imports | No generated file, but it would run alongside the preset's Sass handling of `.css` and could conflict. Hardest to follow, and most likely to break on SDK upgrades. |

## ServiceNow page runtime quirks

Four problems come from the ServiceNow page runtime, not from Tailwind or React. None shows on the local dev server, so all are easy to miss until the page runs on the instance.

**(d) The instance caches the stylesheet across deploys.** The CSS is stored as an attachment on a `sys_ux_theme_asset` record and served from `/uxta/<id>.assetx?path=generated/tailwind.css`. A redeploy replaces the attachment, but the record itself does not change (its `sys_updated_on` and `sys_mod_count` stay as they were on the first install). The `/uxta/` endpoint caches the asset on the server and serves the old CSS, with `Last-Modified` still at the first install. The `v=` query parameter in the URL changes with every build, but the server ignores it. The JavaScript is not affected, so after a deploy the page runs new code against old CSS. Found on 2026-12-13: the deployed attachment had the same MD5 as `dist/static/generated/tailwind.css`, while `/uxta/` still served a build from before the Sand themes, so every theme test in `pnpm e2e` failed. The fix is to flush the server caches after a deploy that changes CSS: open `https://<instance>/cache.do` while logged in as an admin (it needs a browser session; basic auth is redirected to the login page). Use this only on a dev instance, because a cache flush slows the instance for a short time.

**(a) Quirks mode breaks `:hover` and `:active`.** A UI page must not have a doctype. The SDK guide says so (`node_modules/@servicenow/sdk/docs/guides/ui-page-patterns-guide.md`: "Never add `<!DOCTYPE html>`"). The page therefore always renders in quirks mode (`document.compatMode === 'BackCompat'`, checked on the dev server and on the instance). In quirks mode, `:hover` and `:active` follow the [hover/active quirk](https://quirks.spec.whatwg.org/#the-active-and-hover-quirk): they match only links when the compound selector has no type, class, id, attribute or other pseudo-class. In Chromium quirks mode, `.hover-gallery > *:hover` and `.hover-gallery:has(:hover) > :nth-child(1)` do not match a hovered `<div>`. daisyUI's Hover Gallery depends on both selectors, so it never reacts to the mouse.

The fix is `fixQuirksModeHover()` in `now.tailwind.mjs`, which `cssCompatPlugin()` applies to the generated CSS. It inserts `:where(*)` before each `:hover` or `:active` that starts a compound selector: `.a > *:hover` becomes `.a > :where(*):hover`, and `.a:has(:hover)` becomes `.a:has(:where(*):hover)`. `:where(*)` has zero specificity and matches every element, so the cascade is unchanged, and the selector now matches in quirks mode. `.btn:hover`, `&:hover` and `@media (hover:hover)` are left alone, because they need no rewrite. Every case is in `scripts/test-css-compat.mjs`.

**(b) Prototype.js replaces `Array.from`.** The instance's UI page loads Prototype.js 1.7.3 (`window.Prototype.Version === '1.7.3'`). Its `Array.from` ignores the map function, so `Array.from({ length: 3 }, fn)` returns `[null, null, null]`. Prototype also adds enumerable methods to `Array.prototype` (`first`, `last`, `each`, ...), so a `for...in` loop over an array visits them too. The dev server does not load Prototype, so this bug appears only on the instance. Hover Gallery and Hover 3D render empty, and Pagination has no page buttons.

**(c) The platform's global theme CSS paints `html` and `body`.** The UI page loads the instance's global theme stylesheet (from `<sdk:now-ux-globals>`), which sets `html, body` to `background-color: RGB(var(--now-color_background--primary, 255, 255, 255))` and a text colour from `--now-color_text--primary`, with white and dark-teal fallbacks. Those tokens follow the platform's own theme, not the daisyUI `data-theme`, so a dark daisyUI theme showed a white page with dark text. The platform rule is unlayered, so it beats every `@layer` rule, including daisyUI's own `:root` base rule. The fix is one unlayered rule in the entry CSS, `src/client/styles/app.css`: `:root, :root > body { background-color: var(--color-base-100); color: var(--color-base-content); }`, placed after the theme blocks. A plain `html, body` rule would tie the platform rule on specificity and win only because our stylesheet happens to load after the platform's. `:root` (one pseudo-class) beats `html` (one element), and `:root > body` beats `body`, so the rule wins in any load order. `pnpm e2e` against an instance checks the result: the theme tests compare the body background with the theme's `base-100`.

The rules for `src/client`:

- Do not call `Array.from(`. For a range, write `[...Array(n).keys()].map(...)`. For a FileList, spread it (`[...files]`), because a FileList is iterable.
- Do not write `for (... in ...)` loops. Use `for...of` or a method such as `map`.
- `scripts/check-source.mjs` enforces both rules and prints `file:line` for each hit. `pnpm test` runs it.

## How

### Pipeline

```
src/client/styles/app.css           Tailwind entry (@import "tailwindcss" source(none);
        │                             @source "../**/*.{ts,tsx,html}"; @plugin "daisyui" {...})
        ▼  Tailwind CLI --minify    prebuild step 1 (buildTailwind)  |  dev: --watch
src/client/generated/tailwind.css   gitignored; regenerated on every build
        │  imported by src/client/main.tsx
        ▼  cssCompatPlugin (var() operator fallbacks -> calc(); :hover -> :where(*):hover)   first in the plugin list
        ▼  Rollup + servicenowFrontEndPlugins (Sass, extraction)
        ▼  minifyCssPlugin (lightningcss)   build only
        ▼  preloadAssetsPlugin (now.preload.mjs)   build only; writes the CSS and vendor preloads into index.html
dist/static/...                     JS bundle + CSS (extracted to /uxta/ if over 14,336 chars)
        ▼  now-sdk build -> pnpm run deploy
instance: the UI page preloads the CSS and the vendor chunks; the JS adds the stylesheet link and renders behind
          a loading overlay until the CSS is applied (docs/page-loading.md)
```

### What each file does

- **`now.tailwind.mjs`**: the reusable part. It exports four things:
  - `buildTailwindCss({ rootDir, path, logger })` deletes the old generated CSS, runs the CLI with `--minify`, rejects on a non-zero exit, and logs the output size in bytes. Deleting first means a failed run cannot leave a stale file.
  - `watchTailwindCss({ rootDir, path, logger })` starts the CLI with `--watch`. The caller owns the process and kills it. If the watcher exits on its own (for example, the stdin case below), it logs a warning with the exit code and that CSS will no longer update until `pnpm dev` is restarted. A stop by the dev hook or by a terminal signal is not reported as a failure.
  - `wrapOperatorFallbacks(css)` rewrites every `var(--name,FALLBACK)` whose fallback has a top-level binary operator (` + `, ` - `, ` * `, ` / `) to `var(--name,calc(FALLBACK))`. It scans parentheses instead of using one regex, and it handles nested `var()` calls. It is pure string-in, string-out, so `pnpm test` covers it directly.
  - `fixQuirksModeHover(css)` inserts `:where(*)` before each `:hover` or `:active` that starts a compound selector, so the hover quirk does not apply on ServiceNow pages (see "ServiceNow page runtime quirks"). It is pure string-in, string-out, like `wrapOperatorFallbacks`.
  - `cssCompatPlugin()` is a Rollup plugin. It applies `fixQuirksModeHover(wrapOperatorFallbacks(css))` to the generated Tailwind file only. It must come before `servicenowFrontEndPlugins(...)`, because Rollup runs transform hooks in plugin order and the preset's Sass step is a transform.
  - `minifyCssPlugin()` is the Rollup plugin described above.
- **`now.prebuild.mjs`** exports `[buildTailwind, buildClient]`. Tailwind runs first, because the Rollup build bundles the file it writes. `buildClient` is the original Rollup build. Its plugins are `cssCompatPlugin()` first, then the SDK plugins, then `minifyCssPlugin()`, then `preloadAssetsPlugin()`.
- **`now.preload.mjs`**: `preloadAssetsPlugin({ scope })` writes `<link rel="preload" as="style">` for the stylesheet (its exact hashed URL, read from the bundle) and `<link rel="modulepreload">` for the vendor chunks into the built `index.html`, so both download with the HTML instead of after the JavaScript. Without it the CSS arrives after React's first render. See [page-loading.md](page-loading.md).
- **`now.dev.mjs`** runs `buildTailwindCss` once, so the first page load has styles. It then starts `watchTailwindCss` next to the existing Rollup `watch(...)`, whose plugins are `[cssCompatPlugin(), servicenowFrontEndPlugins(...)]`. The Tailwind process is killed on process `exit`, on `SIGINT` (Ctrl+C, exit code 130) and on `SIGTERM` (IDE or process manager, exit code 143).
- **`src/client/styles/app.css`** is the only CSS source file. There is no hand-written CSS for layout or components.
- **`src/client/css.d.ts`** declares `*.css` modules so `import './generated/tailwind.css'` typechecks.
- **`scripts/check-css.mjs`** is the review check. See "Verify" below.
- **`scripts/test-css-compat.mjs`** is the unit test for `wrapOperatorFallbacks` and `fixQuirksModeHover` (`pnpm test`).
- **`scripts/check-source.mjs`** fails when `src/client` contains `Array.from(` or a `for (... in ...)` loop, which Prototype.js breaks on the instance (`pnpm test`).
- **`scripts/fixtures/not-scanned.tsx`** holds a class (`bg-[#123456]`) that must never be generated. It sits outside `src/client`, so the `@source` glob does not scan it.

### Purge rules

- `source(none)` turns off Tailwind's automatic source detection. Only the explicit `@source "../**/*.{ts,tsx,html}"` line (relative to `app.css`, so `src/client`) is scanned. Anything outside it is never generated.
- **Dynamic class names are purged.** Tailwind finds classes by reading source text, so `` `btn-${variant}` `` is never found and the class is missing from the CSS. Write full class names in the source, for example a lookup table `{ primary: 'btn-primary', secondary: 'btn-secondary' }`.
- **Escape hatch:** if a class can only be built at runtime, list it in `app.css` with `@source inline("btn-secondary");`. Tailwind then generates it regardless of the source text. Use this sparingly.

### Watch mode caveats

- **Stdin must stay open.** The watcher's stdin is a pipe owned by the parent. The Tailwind CLI exits with code 0 after its first build when its stdin is at EOF (for example, when dev is started with `< /dev/null`). That would stop the watcher silently.
- **Removed classes linger until restart.** In watch mode, Tailwind keeps a class after it is removed from the source (verified with Tailwind 4.3.5). Adding a class regenerates the CSS right away. Restart `pnpm dev` to drop removed classes. The build is a fresh process, so it is always exact.
- **Dev output is not minified.** Only the build runs `minifyCssPlugin()`, as the watch output is for local iteration.

### Verify

Run these from the project root:

```sh
pnpm build && pnpm check:css
```

Unit tests for the CSS rewrites, and the source scan for Prototype.js-unsafe code:

```sh
pnpm test
```

Expected: `test-css-compat passed (29 cases)`, then `check-source passed (no Array.from or for...in in src/client)`. A failing case prints the input and the assertion diff. A failing source check prints `file:line` for each hit.

Check the built CSS for the hover rewrite. The first count must be above 0, and the second must be above 0 too, because the media query `(hover:hover)` is kept as is:

```sh
grep -o ':where(\*):hover' dist/static/generated/tailwind.css | wc -l
grep -c '(hover:hover)' dist/static/generated/tailwind.css
```

Expected build output: the build log has a line like `Generated Tailwind CSS: src/client/generated/tailwind.css (259183 bytes)`, followed by `Build completed successfully`. The size grows as component pages are added. `check:css` prints `check:css passed (1 shipped CSS file(s) checked)` and exits 0.

`check:css` enforces four rules and reports every failure:

1. `src/client/generated/tailwind.css` exists.
2. The purge sentinel `123456` is absent from it (the fixture is not scanned).
3. The required daisyUI classes `.btn`, `.drawer`, `.navbar` and `.menu` are present. The match requires a boundary, so `.menu` does not match `.menu-title`.
4. Every `.css` file under `dist/static` (searched recursively) is minified: no line starts with whitespace and there are at most 5 lines.

Also check that a failed Tailwind run fails the build: break the first line of `app.css` with `@import "does-not-exist";` and run `pnpm build`. It must exit non-zero, and `src/client/generated/tailwind.css` must not exist afterwards.

For the dev watch, run `pnpm dev`, add a class to a component, and within a few seconds `src/client/generated/tailwind.css` contains it, with no restart. Stopping dev with Ctrl+C leaves no `tailwindcss` process behind.

Browser checks for the theme, the hover behaviour and the layout at phone width: `pnpm e2e` runs the Playwright suite in `e2e/` (see [e2e.md](e2e.md)).

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`. It needs no ServiceNow instance and no credentials. It runs these steps in order:

1. `pnpm typecheck`: `tsc --noEmit`.
2. `pnpm test`: the CSS-compat unit tests and the Prototype.js source scan. These catch the two runtime bugs above before an instance does.
3. `pnpm exec now-sdk build --frozenKeys`: the prebuild (Tailwind, then Rollup) and the SDK build. It fails if `src/fluent/generated/keys.ts` would change, so a missing or stale committed key is caught here.
4. `pnpm check:css`: checks the shipped CSS.

The job does not run the end-to-end checks. They need an instance, so they stay in "Verification on an instance".

## Copy this into your own now-sdk app

Work through the list in order. Each item names the file in this repo to copy from.

- [ ] **Scope.** Pick a scope name that starts with your instance's vendor prefix: `x_<company code>_<name>`, at most 18 characters. Find the code in the instance's `glide.appcreator.company.code` system property. Set it in `now.config.json` (`scope`), and keep `scopeId` as the scope's own ID. The example uses `x_2350307_twdaisy` (17 characters) on an instance whose code is `2350307`.
- [ ] **Dependencies.** Install the four packages pinned exactly: `pnpm add -D -E tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 daisyui@5.8.3 lightningcss@1.33.0`. Check that `package.json` has no `^` or `~` on them. Also add `"typecheck": "tsc --noEmit"` if you use it.
- [ ] **`allowBuilds`.** Copy the `allowBuilds` block from `pnpm-workspace.yaml`. Only packages with install scripts need an entry. This example lists `@parcel/watcher` and `@swc/core`. Tailwind and lightningcss have no install script (they ship platform binaries as optional packages), so they need no entry.
- [ ] **`now.tailwind.mjs`.** Copy it to the project root unchanged. It holds `buildTailwindCss`, `watchTailwindCss`, `wrapOperatorFallbacks`, `fixQuirksModeHover`, `cssCompatPlugin` and `minifyCssPlugin`.
- [ ] **`src/client/styles/app.css`.** Copy the entry CSS. Change the `@source` glob and the `@plugin "daisyui"` theme list to match your own source tree and themes.
- [ ] **`src/client/css.d.ts`.** Copy it so `import './generated/tailwind.css'` typechecks.
- [ ] **Client entry.** Add `import './generated/tailwind.css'` to your React entry (`src/client/main.tsx` here). Import it from JavaScript, because the SDK does not bundle `<link>` tags.
- [ ] **`now.prebuild.mjs`.** Export the array `[buildTailwind, buildClient]`. Tailwind runs first, because the Rollup build bundles the file it writes. In `buildClient`, the plugin list is `cssCompatPlugin()` first, then `servicenowFrontEndPlugins(...)`, then `minifyCssPlugin()` last.
- [ ] **`now.dev.mjs`.** Call `buildTailwindCss` once, start `watchTailwindCss`, and kill it when dev stops (the `exit`, `SIGINT` and `SIGTERM` handlers). The Rollup `watch(...)` plugin list starts with `cssCompatPlugin()`, then `servicenowFrontEndPlugins({ dev: true, ... })`. Do not add `minifyCssPlugin()` here, because dev output is not minified.
- [ ] **Preload and loading overlay (optional, recommended).** Copy `now.preload.mjs` and add `preloadAssetsPlugin({ scope: config.scope })` last in `now.prebuild.mjs`'s plugin list. Copy the overlay markup and `<style>` from `src/client/index.html`, `src/client/loading/` and the gate in `src/client/main.tsx`. Add `async="async"` to the entry script only together with `processShim.ts`. See [page-loading.md](page-loading.md).
- [ ] **Viewport meta tag.** Add `<meta name="viewport" content="width=device-width, initial-scale=1" />` to the UI page's `<head>`, self-closed (the page is processed as XML). ServiceNow does not add one, and without it a phone lays the page out about 980px wide, so the responsive breakpoints never apply. See [showcase-shell.md](showcase-shell.md), "Breakpoints".
- [ ] **`.gitignore`.** Add `src/client/generated/`. The generated CSS is rewritten on every build and must not be committed.
- [ ] **`now.config.json`.** Set `"packageSourceCodeOnInstance": false`. The SDK then does not package the client source for editing on the instance. The trade-off: Tailwind cannot run on the instance, so an edit made there would get no new CSS. Edit the source locally and redeploy instead.
- [ ] **Checks.** Copy `scripts/check-css.mjs`, `scripts/fixtures/not-scanned.tsx`, `scripts/test-css-compat.mjs` and `scripts/check-source.mjs` into `scripts/`. Add `"check:css": "node scripts/check-css.mjs"` and `"test": "node scripts/test-css-compat.mjs && node scripts/check-source.mjs"` to `package.json`. `check-css` also checks the classes listed in `REQUIRED_CLASSES`, which are this example's own. Replace that list with the classes your app uses, or the check fails.
- [ ] **Generated IDs.** The SDK build writes `src/fluent/generated/keys.ts`. This repo commits it, because it is not in `.gitignore`, so IDs stay the same on a clean clone. Commit it too, and commit any change that `pnpm build` makes to it.
- [ ] **Credentials in containers.** On a machine with an OS keyring, `npx now-sdk auth --add` stores the credential. In a container without a keyring, set `SN_SDK_KEY_SOURCE=env` and give the encryption key through `SN_SDK_ENCRYPTION_KEY`, read from a file that is not in the repo (for example `export SN_SDK_ENCRYPTION_KEY="$(cat <path-to-key-file>)"`). Never write the key or any credential into the repo, a doc or a commit.
- [ ] **Run the checks.** `pnpm build && pnpm check:css`, then `pnpm test`, then `pnpm typecheck` if you added it. All must exit 0.
- [ ] **Deploy.** `pnpm build`, then `pnpm run deploy`. `now-sdk install` deploys `dist/` as it is and does not build. Not `pnpm deploy`, which is a pnpm built-in. After a deploy that changes CSS, open `https://<instance>/cache.do` as an admin, or the instance keeps serving the old stylesheet (see "ServiceNow page runtime quirks", (d)).

## Troubleshooting

- **A class is missing from the page.** Tailwind only generates classes it finds as text in a scanned file. A class built at runtime (`` `btn-${variant}` ``) is never found, and a file outside the `@source` glob is never scanned. Write full class names in a lookup table. If a class can only be built at runtime, list it with `@source inline("<class>");` in `app.css`. Check the result with `grep "<class>" src/client/generated/tailwind.css`.
- **The shipped CSS is not minified.** `minifyCssPlugin()` must come after `servicenowFrontEndPlugins(...)` in the Rollup plugin list of `now.prebuild.mjs`. The SDK's Sass step re-expands CSS, so a minifier placed before it has no effect. `pnpm check:css` fails when this happens.
- **The CSS is inlined into the JS and not served from `/uxta/`.** The SDK extracts a stylesheet only when it is over 14,336 characters (`14 * 1024`). Smaller CSS is inlined into the bundle, which is correct but not what this example expects. Check the size with `wc -c src/client/generated/tailwind.css`, and compare it with 14,336.
- **Sass error "Operators aren't allowed in plain CSS".** A `var()` fallback contains math, which the Sass plain-CSS parser rejects (see "Why"). `cssCompatPlugin()` is missing from one of the two hooks, or it is not the first plugin. Put it first in both.
- **Dev leaves a Tailwind watcher running.** Stop dev by sending SIGINT or SIGTERM to the node process that runs `.../@servicenow/sdk/bin/index.js run dev` (find it with `ps`). Do not signal the `sh` wrapper above it, because the hook's exit handlers run only in the node process. If a `tailwindcss` process is still running afterwards, stop it by its PID from `ps`.
- **`Unable to install third party application '<scope>'`.** The instance rejects the scope before it installs anything. The scope must start with the instance's vendor prefix (`glide.appcreator.company.code`), as `x_<company code>_<name>`, and be at most 18 characters. A scope without the instance's prefix (for example `x_<other-name>_app`) is treated as a third-party Store app and refused. Rename the scope in `now.config.json`, then grep the repo for the old name (`git grep -n <old-scope>`), because the scope appears in `src/fluent/ui-pages`, `src/client/hooks/useRouteParam.ts` and the generated `src/fluent/generated/keys.ts`. Delete `keys.ts` and run `pnpm build` to regenerate it. The error message names the scope but not the cause, so check the prefix first. The execution tracker link that `now-sdk` prints has the detail.
- **`pnpm deploy` does something else.** `pnpm deploy` is a pnpm built-in. Use `pnpm run deploy`.
- **A daisyUI hover effect doesn't react.** The page is in quirks mode, where a bare `:hover` or `:active` (for example `.hover-gallery > *:hover`) matches only links (see "ServiceNow page runtime quirks"). Check that `grep -o ':where(\*):hover' src/client/generated/tailwind.css` finds matches, and that `cssCompatPlugin()` is first in both hooks. A display utility on the item (`flex`, `grid`) also breaks it: daisyUI hides the first item with `display: none`, and the utility class wins. Keep the item's display utilities on an inner element (Hover Gallery does this). Hover effects need a real pointer. Playwright's headless Chromium applies `:hover` to `page.mouse.move`, and `pnpm e2e` tests both hover pages.
- **A list renders empty only on the instance.** Prototype.js 1.7.3 replaces `Array.from` on ServiceNow pages, and it returns `[null, null, null]` for `Array.from({ length: 3 }, fn)`. The dev server does not load Prototype, so the bug shows only on the instance. Replace the call with `[...Array(n).keys()].map(...)`, or spread the iterable. `pnpm test` runs `scripts/check-source.mjs`, which finds every `Array.from(` and `for...in` loop in `src/client`.
- **A CSS change is deployed but the instance still shows the old styles.** The `/uxta/` endpoint serves a cached copy of the stylesheet (see "ServiceNow page runtime quirks", (d)). Compare the served file with the build: `grep -c <new-class> dist/static/generated/tailwind.css` against the same grep on the `/uxta/…assetx` response from devtools. Open `https://<instance>/cache.do` as an admin, then reload the page.
- **The dev page goes blank after `pnpm build`.** The build deletes and rewrites `src/client/generated/tailwind.css` and `dist/static`, which the running dev server serves. Stop dev and start it again with `pnpm dev`.

## Verification on an instance

Run these on a dev instance that the repo owner has approved. Do not use a production instance. Use the instance only after `pnpm build && pnpm check:css` has passed.

1. Add the instance credential: `npx now-sdk auth --add` (interactive). In a container, use the environment-variable setup from the checklist above.
2. Deploy: `pnpm run deploy`. Expected: exit 0, and the install summary reports success. If the CSS changed since the last deploy, open `https://<instance>/cache.do` as an admin (see "ServiceNow page runtime quirks", (d)).
3. Run the browser suite against the instance: `E2E_BASE_URL='https://<instance>/x_2350307_twdaisy_showcase.do' E2E_USER=… E2E_PASSWORD=… pnpm e2e` (see [e2e.md](e2e.md)). Expected: `257 passed`, `1 skipped`. It covers steps 4 and 5 below, and the hover effects.
4. Open `https://<instance>/x_2350307_twdaisy_showcase.do` in a browser. In devtools, confirm the CSS is requested from `/uxta/…assetx` and not inlined in the JS. Confirm the CSS response is minified (no indented lines).
5. Confirm the theme switcher changes the theme and the choice survives a reload. Confirm every `?component=<slug>` page for every slug in the registry renders. Confirm `?component=nope` shows the home page.
6. Confirm that Tailwind preflight does not visibly clash with what `<sdk:now-ux-globals>` loads. Compare the ServiceNow chrome on the page with and without the showcase CSS, or state what you observed.

Without a browser login, a command-line check gives a first signal. An unauthenticated request to the page should redirect to the login or session page, not return the page.

```sh
curl -s -o /dev/null -w "%{http_code}\n" https://<instance>/x_2350307_twdaisy_showcase.do
```

Results (2026-12-13, a ServiceNow personal developer instance, scope `x_2350307_twdaisy`, headless Chromium after a normal login):

- `pnpm run deploy` completed ("Installation completed").
- `x_2350307_twdaisy_showcase.do` renders the shell with daisyUI styling, and Tailwind preflight applies (body margin 0) without breaking what `<sdk:now-ux-globals>` loads. No page errors.
- The stylesheet is served as a theme asset: `/uxta/<id>.assetx?path=generated/tailwind.css` (HTTP 200). It is minified (one line, about 259 KB) and contains the daisyUI classes.
- The theme choice persists across a reload. `?component=nope` shows the home page. All 68 `?component=<slug>` pages render.
- Not covered by the first headless run: Hover Gallery's hover effect. The later `pnpm e2e` run covers it (see below).

Results of `pnpm e2e` against the same instance (2026-12-13, after the Sand themes, `@playwright/test` 1.66.0 headless Chromium): `159 passed`. That includes the four theme tests (the body background and the primary button match each theme, and Sand matches its literal values), Hover Gallery and Hover 3D with a real pointer, and the instance-only checks (quirks mode, Prototype.js 1.7.3, minified `/uxta/` CSS, galleries of 2, 4 and 9 items). The first run failed the four theme tests because of the stale stylesheet in (d). They passed after `cache.do`.

## Notes

- `pnpm typecheck` passes in a fresh clone without the generated file, because `css.d.ts` declares the `*.css` module. The build and `check:css` need the file, so run `pnpm build` first.
- `pnpm dev` needs instance credentials (`npx now-sdk auth --add`). Without them it cannot start, and the watcher can still be checked on its own (see "Watch mode caveats").
