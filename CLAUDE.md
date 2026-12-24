# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project goal

This is a ServiceNow scoped app (`x_2350307_twdaisy`) built with the ServiceNow SDK (`now-sdk`). It is a reference example of **Tailwind CSS + daisyUI** running inside the `now-sdk` build and deploy flow. Its UI is a React 19 + TypeScript UI Page, a showcase of daisyUI components.

- `pnpm build` runs Tailwind (with daisyUI), minifies the output, and produces only the CSS the app uses.
- That CSS is bundled and packaged into the scope by the normal SDK build, so `pnpm run deploy` ships it. There are no CDN links and no manual uploads.
- `pnpm dev` keeps the same styling, and regenerates the CSS when a class changes.

`docs/tailwind-daisyui-integration.md` explains why the pipeline is shaped this way, and has the checklist for copying it into another app.

## Commands

The package manager is pnpm (v12).

| Task | Command |
|---|---|
| Install deps | `pnpm install` |
| Type check (`tsc --noEmit`) | `pnpm typecheck` |
| Build app + package (runs Tailwind first) | `pnpm build` (`now-sdk build`) |
| Check the built CSS | `pnpm check:css` (run after `pnpm build`) |
| Unit tests for the CSS rewrites, the preload helpers and the Typeahead filter rule, the Prototype.js source scan, the theme-list sync check, and the playground sync check | `pnpm test` |
| Local component playground, dev server with hot reload, no instance (`docs/playground.md`) | `pnpm playground` (`PLAYGROUND_PORT` sets the port, default 5173) |
| Build the playground to `playground/dist/` | `pnpm playground:build` |
| Serve the built playground (what CI tests) | `pnpm playground:preview` |
| Browser suite for the playground (Playwright; no instance, no credentials) | `pnpm e2e:playground` |
| Sync check: the playground's components, variations and templates against the showcase (also run by `pnpm test`) | `pnpm check:playground` |
| Browser end-to-end suite (Playwright; starts `pnpm dev`, needs instance credentials; see `docs/e2e.md`) | `pnpm e2e` |
| CI build (no instance needed; also runs in GitHub Actions) | `pnpm exec now-sdk build --frozenKeys` |
| Deploy to instance | `pnpm build`, then `pnpm run deploy` (`now-sdk install`, which deploys `dist/` as it is and does **not** build). **Not** `pnpm deploy`: that is a built-in pnpm command and does something else. After a CSS change, open `<instance>/cache.do` as admin, or `/uxta/` keeps serving the old stylesheet (integration doc, quirk (d)). |
| Local dev server (proxies to instance) | `pnpm dev` (`now-sdk run dev`) |
| Instance auth | `npx now-sdk auth --add` (needed before deploy/dev) |
| Fetch instance type defs | `pnpm types` (`now-sdk dependencies`) |

Packages that run install scripts must be listed under `allowBuilds` in `pnpm-workspace.yaml`. Otherwise pnpm skips their builds. Tailwind and lightningcss have no install script, so they need no entry.

## Architecture

Two source trees, configured by `now.config.json` together with SDK defaults:

- `src/fluent/**/*.now.ts`: **Fluent** metadata (ServiceNow records written in TypeScript). `src/fluent/ui-pages/showcase.now.ts` defines the `UiPage` record. It imports `src/client/index.html` and serves it at `x_2350307_twdaisy_showcase.do`. `src/fluent/rest/theme-preference.now.ts` is the scripted REST API (`GET`/`PUT /api/x_2350307_twdaisy/theme`) that reads and saves the user's theme preference.
- `src/client/`: the React + TypeScript front end. `index.html` includes `<sdk:now-ux-globals>`, a `<g2:evaluate>` Jelly block that renders the user preference `x_2350307_twdaisy.theme` into `<html data-theme>`, the loading overlay (`#app-loader`, styled inline), and loads `main.tsx` as an `async` module. See `docs/page-loading.md`.
  - `main.tsx` imports the generated CSS, resolves the initial theme (`themePreference.ts`), and renders `<ThemeProvider initialTheme><App /></ThemeProvider>` behind the overlay. `loading/pageReveal.ts` fades the overlay out once the stylesheet is applied and React has committed (`loading/FirstCommit.tsx`). `loading/processShim.ts` must stay: with `async`, the platform's `ui-mega` throws without it.
  - `App.tsx` holds the rail's expanded state and renders the shell: `components/shell/Shell.tsx` (the Employee Slate layout: the page card with its header strip, which shows the page's icon, title and subtitle and has a `headerEnd` slot on the right; the theme menu and light/dark switch sit at the bottom of the rail and of the phone menu), `Sidebar.tsx` (the 52px rail, expanding to 288px), `MobileMenu.tsx` (the phone top bar and menu), and the page for the current route. See `docs/showcase-shell.md`.
  - `registry.ts` combines the entries of the category files in `categories/*.ts` into `components`, which drive the sidebar, the home page and the router. Add a page by adding one entry to its category file, not to `registry.ts`.
  - `pages/components/<Name>Page.tsx` holds one component page per daisyUI component. A page has no `<h1>` (the header strip shows its title); its first card is `About the <Name>`. `pages/HomePage.tsx` is the home page. Sample pages (full pages built from several components) live in `pages/samples/<page>/` and register in `categories/sample-pages.ts`.
  - `components/` holds shared pieces (`ThemeProvider`, `RouteLink`, `DemoSection`), `components/typeahead/` holds the shared combobox (local filtering, or lazy loading with debounce, load on open and infinite scroll; see `docs/typeahead.md`), and `components/shell/` holds the shell (`Shell`, `Sidebar`, `MobileMenu`, `ThemeControls` (the theme menu and light/dark switch), `RailTooltip`, `railItem`, `ToggleIcon`, `storage`, `pageHeader` (the header strip's content: registry defaults, and the `usePageHeader` override a page can call)). `hooks/useRouteParam.ts` is the query-string router.
  - `styles/app.css` is the only CSS source. It is the Tailwind entry, and it selects the daisyUI themes (the ServiceNow Sand theme in light and dark, which is the default, plus daisyUI's light and dark; see `docs/sand-theme.md`).

### Routing

The UI page is one URL, `x_2350307_twdaisy_showcase.do`. Each component page is `x_2350307_twdaisy_showcase.do?component=<slug>`, and no slug or an unknown slug shows the home page. The shell follows the Employee Slate layout (`docs/showcase-shell.md`), and its rail lists every page. Use query strings only, never hash routes (`#...`), because hash routes break inside the Polaris iframe. `useRouteParam` reads `location.search`. Links inside the app use `RouteLink`.

### How the front end is built

The SDK does not bundle the client on its own. The hook scripts in the repo root do it:

- `now.prebuild.mjs` runs before `now-sdk build`. It exports `[buildTailwind, buildClient]`. The first step runs Tailwind (`now.tailwind.mjs`) and writes `src/client/generated/tailwind.css`. The second step runs Rollup with `servicenowFrontEndPlugins(...)`. Its plugin list is `cssCompatPlugin()` first, then `servicenowFrontEndPlugins(...)`, `minifyCssPlugin()`, and `preloadAssetsPlugin()` (`now.preload.mjs`) last. The last one writes the stylesheet and vendor-chunk preloads into the built `index.html`.
- `now.dev.mjs` is the dev-mode equivalent. It builds the CSS once, runs the Tailwind watcher, and runs Rollup in watch mode with `cssCompatPlugin()` first. It serves through the SDK dev server, which proxies `/api`, `/uxta` and similar paths to the instance.
- `now.tailwind.mjs` holds the helpers both hooks use. Read it before changing either hook.

Both hooks receive `{ rootDir, config, fs, path, logger, ... }` from the SDK. Use the provided `fs`/`path` rather than importing Node's.

### CSS rules (Tailwind)

- The SDK's Sass step has no PostCSS, so Tailwind directives are never processed by it. Tailwind runs as a separate CLI step before Rollup. Its output is imported from `main.tsx`, because `<link>` tags are not bundled.
- `cssCompatPlugin()` rewrites the generated CSS in two ways: `var()` fallbacks that contain math become `calc()` (Sass rejects operators outside `calc()`), and `:hover`/`:active` that start a compound selector become `:where(*):hover` (ServiceNow pages are in quirks mode, where the hover quirk breaks them). It must stay first in both plugin lists. Do not add a doctype to a UI page (it is not allowed on ServiceNow pages).
- The ServiceNow runtime rules (no `Array.from(`, no `for…in`, the unlayered body colour rule) are in `.claude/rules/servicenow-runtime.md`. `scripts/check-source.mjs` enforces the first two in `pnpm test`.
- `minifyCssPlugin()` must come after `servicenowFrontEndPlugins(...)`, because the Sass step re-expands CSS.
- Purge: only `src/client/**/*.{ts,tsx,html}` is scanned (`@source` in `app.css`, with `source(none)`). Write full class names. A class built from a template string is purged. Use `@source inline(...)` only when a class can be built at runtime only.
- Stylesheets over 14,336 characters are extracted to `/uxta/`. Smaller ones are inlined into the JS.
- `pnpm check:css` checks the output (generated file exists, purge sentinel absent, required classes present, shipped CSS minified). Its `REQUIRED_CLASSES` list must be updated when a page needs a daisyUI class that no other check covers.
- Generated CSS (`src/client/generated/`, `.now/`, `dist/`, `target/`) is gitignored.

Full details, the troubleshooting list and the copy checklist are in `docs/tailwind-daisyui-integration.md`. The showcase shell and the component pages are in `docs/showcase-app.md`.

### Playground

`playground/` is a separate Vite + React app that shows every component and variation, and the showcase's sample pages (its Templates section), with no instance and no credentials. It imports nothing from `src/client/` except the CSS entry (`playground/styles/playground.css` imports `app.css`). Nothing in it is read by `now-sdk build`. A showcase page and its playground copy change in the same commit: `.claude/rules/playground.md` says so, and `pnpm check:playground` fails when they drift. See [docs/playground.md](docs/playground.md).

### SDK reference docs

The installed SDK ships detailed guides in `node_modules/@servicenow/sdk/docs/`, notably `guides/ui-page-guide.md`, `guides/ui-page-patterns-guide.md`, `guides/ui-page-theming-guide.md` (Horizon tokens such as `--now-color_*`, useful for mapping a daisyUI theme), and `configuration/now-config-reference.md`. Read these before guessing at Fluent APIs or `now.config.json` keys.

## Rules and skills for agents

`.claude/rules/` holds the coding rules (styling, CSS, React + TypeScript, HTML and accessibility, code quality, ServiceNow runtime, playground). Each one loads only when a matching file is read. `.claude/skills/` holds two vendored skills: daisyUI's official skill and Vercel's React best practices, pinned in `.claude/skills/VENDORED.md`. See `docs/agent-rules.md`.

## Rule: document every implementation in `docs/`

Every implementation change must come with documentation in the `docs/` folder. Create the folder if it does not exist. The doc explains:

- **Why**: the problem, the constraints (SDK/ServiceNow limits found along the way), and the alternatives considered and rejected.
- **How**: what was changed and where (files, build hooks, config), how it fits into the `now-sdk` build/deploy flow, and how to verify it, including the commands and expected output.

Update the existing doc when changing something it already covers instead of adding a new one. Keep `docs/` in the same commit as the code it describes.
