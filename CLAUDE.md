# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project goal

This is a ServiceNow scoped app (`x_tailwind_daisyui`) built with the ServiceNow SDK (`now-sdk`). Its UI is a React 19 UI Page. The goal is to get **Tailwind CSS + daisyUI** working inside the `now-sdk` build/deploy flow:

- `pnpm build` must run Tailwind (with daisyUI), optimize/minify the output, and produce only the CSS the app uses.
- That generated CSS must be bundled and packaged into the ServiceNow scope by the normal SDK build, so `pnpm run deploy` ships it to the instance. There should be no CDN links and no manual uploads.
- `pnpm dev` should keep working with the same styling.

The starting point is the stock SDK React template (an "Incident Response Manager" page that uses plain per-component `.css` files).

## Commands

The package manager is pnpm (v12). There are no test or lint scripts yet.

| Task | Command |
|---|---|
| Install deps | `pnpm install` |
| Build app + package | `pnpm build` (`now-sdk build`) |
| Deploy to instance | `pnpm run deploy` (`now-sdk install`). **Not** `pnpm deploy`: that is a built-in pnpm command and does something else. |
| Local dev server (proxies to instance) | `pnpm dev` (`now-sdk run dev`) |
| Instance auth | `npx now-sdk auth` (needed before deploy/dev) |
| Fetch instance type defs | `pnpm types` (`now-sdk dependencies`) |

Packages that need install scripts (native builds) must be listed under `allowBuilds` in `pnpm-workspace.yaml`. Otherwise pnpm skips their builds. Any new native dependency (for example `@tailwindcss/oxide` or `lightningcss`) must be added there.

## Architecture

Two source trees, configured by `now.config.json` together with SDK defaults:

- `src/fluent/**/*.now.ts`: **Fluent** metadata (ServiceNow records written in TypeScript). `src/fluent/ui-pages/incident-manager.now.ts` defines the `UiPage` record. It imports `src/client/index.html` and serves it at `x_tailwind_daisyui_incident_manager.do`.
- `src/client/`: the React front end. Entry points are the `**/*.html` files. Each one includes `<sdk:now-ux-globals>` and loads `main.jsx` as a module. Data goes through the instance Table API (`/api/now/table/...`) using `window.g_ck` as the `X-UserToken` (see `services/IncidentService.js`).

### How the front end is built

The SDK does not bundle the client on its own. The hook scripts in the repo root do it:

- `now.prebuild.mjs` runs before `now-sdk build`. It calls Rollup (`@servicenow/isomorphic-rollup`) with `servicenowFrontEndPlugins(...)`. Every `src/client/**/*.html` file is an input, and the output goes to `config.staticContent.buildDir` (default `dist/static`). The SDK then packages that output into the scope. It may export **an array of async functions** to run several prebuild steps in order. This is the natural place to put a Tailwind step that runs before the Rollup step.
- `now.dev.mjs` is the dev-mode equivalent. It uses `watch(...)` with `dev: true` and serves through the SDK dev server, which proxies `/api`, `/uxta`, and similar paths to the instance using the stored credential.

Both hooks receive `{ rootDir, config, fs, path, logger, ... }` from the SDK. Use the provided `fs`/`path` rather than importing Node's.

### How CSS ends up on the instance (important for Tailwind)

In the `servicenowFrontEndPlugins` React preset, `.css`/`.scss`/`.sass` files **imported from JS** are compiled by the bundled `sass` plugin. There is **no PostCSS step**, so Tailwind directives (`@tailwind`, `@import "tailwindcss"`, `@plugin "daisyui"`) are not processed by the default pipeline. Tailwind has to run first and produce plain CSS that the bundle then imports. The other option is a custom Rollup plugin.

Stylesheets up to 14 KB are inlined into the JS bundle. Anything larger, which a Tailwind/daisyUI build will usually be, is extracted and registered as a `sys_ux_theme_asset` record. That record is served from `/uxta/<id>.assetx`. Fonts are handled the same way, and images over 14 KB are emitted under the scope path. All of these become scope records automatically through `registerExplicitId`. Preset source: `node_modules/@servicenow/isomorphic-rollup/src/servicenow/react-plugins.ts`.

Generated or intermediate CSS should be gitignored (`.now/`, `dist/`, and `target/` already are).

### SDK reference docs

The installed SDK ships detailed guides in `node_modules/@servicenow/sdk/docs/`, notably `guides/ui-page-guide.md`, `guides/ui-page-patterns-guide.md`, `guides/ui-page-theming-guide.md` (Horizon tokens such as `--now-color_*`, useful for mapping a daisyUI theme), and `configuration/now-config-reference.md`. Read these before guessing at Fluent APIs or `now.config.json` keys.

## Rule: document every implementation in `docs/`

Every implementation change must come with documentation in the `docs/` folder. Create the folder if it does not exist. The doc explains:

- **Why**: the problem, the constraints (SDK/ServiceNow limits found along the way), and the alternatives considered and rejected.
- **How**: what was changed and where (files, build hooks, config), how it fits into the `now-sdk` build/deploy flow, and how to verify it, including the commands and expected output.

Update the existing doc when changing something it already covers instead of adding a new one. Keep `docs/` in the same commit as the code it describes.
