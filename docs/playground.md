# Local component playground

## 1. What it is and why

**Why.** `pnpm dev` (`now-sdk run dev`) proxies to a ServiceNow instance and needs credentials, and checking a change
on an instance means a deploy. The playground is a local Vite + React app that shows every daisyUI component and its
variations with **no ServiceNow instance and no credentials**. It is for two things:

1. Looking at components while working on them, with hot reload and all four themes.
2. End-to-end tests without an instance. Each variation is an addressable fixture (`?component=<slug>&variation=<slug>`)
   that Playwright can open directly.

**What it covers and what it does not.** The playground uses the same Tailwind and daisyUI source as the app
(`src/client/styles/app.css`) and the same CSS rewrites. It does not load Prototype.js, the platform's global CSS,
`ui-mega` or Polaris. Instance-only behaviour still needs the instance suite (`docs/e2e.md`).

**Alternatives rejected.**
- *Storybook or Ladle.* A heavy dependency with its own conventions. The components are class-based markup rather than
  prop-driven components, so a controls panel adds little.
- *Sharing sections with the showcase pages.* A refactor of 68 showcase pages, and the playground would not be
  independent fixtures for e2e.
- *SDK Rollup build plus a static server.* Closest to production but no hot reload, slow, and the SDK dev server still
  needs credentials.

## 2. Setup

Prerequisites: Node 24 and pnpm (the version in `package.json` `packageManager`). Then:

```sh
pnpm install
pnpm playground        # http://localhost:5173/
```

No instance login is needed. The port is `5173` by default and can be changed with the `PLAYGROUND_PORT` environment
variable, which both the dev server and `pnpm playground:preview` read. The port is strict: if it is taken, Vite fails
instead of picking another one. Git worktrees that run several playgrounds at once each need their own port.

## 5. How it is built

**Folder layout.**

```
playground/
  index.html            no doctype (quirks mode, like a ServiceNow UI page); <div id="root">; loads ./main.tsx
  main.tsx              imports ./generated/tailwind.css and renders <App />
  App.tsx               the shell (stub for now; Task 2 replaces it)
  vite.config.mjs       the Vite config (see below)
  tsconfig.json         extends the root tsconfig; includes playground/ only
  env.d.ts              declares *.css modules
  styles/playground.css the Tailwind entry: imports src/client/styles/app.css, adds @source for playground/
  generated/            Tailwind output (gitignored)
  dist/                 pnpm playground:build output (gitignored)
```

**Tailwind.** `playground/styles/playground.css` imports the app's CSS and scans `playground/**/*.{ts,tsx}` and
`playground/index.html`, so a class used only in the playground is generated. `src/client/styles/app.css` still scans
only `src/client/`. The instance CSS is produced by `now.tailwind.mjs` from the same app entry as before, so it does
not change when the playground changes. `buildTailwindCss` and `watchTailwindCss` take optional `entry` and `output`
paths (relative to the repo root); the defaults are the app's paths, so the SDK build calls them unchanged.

**Vite config.** `playground/vite.config.mjs` is plain JavaScript, like the other hook files:
- `root` is the `playground/` folder.
- Plugins, in order: `cssCompatPlugin()` with `enforce: 'pre'` (the same quirks-mode hover and `var()` rewrites as the
  instance build, applied to the playground CSS), `@vitejs/plugin-react`, and `playgroundTailwind()`.
- `playgroundTailwind()` generates `playground/generated/tailwind.css` in `buildStart`. In dev it then starts the
  Tailwind watcher, after that first build has finished, so the watcher never races the build for the output file. The
  watcher is killed when the server closes, on exit, and on SIGINT or SIGTERM.
- `server` and `preview` use `PLAYGROUND_PORT` (default `5173`) with `strictPort: true`.
- `build.outDir` is `playground/dist`.

**Scripts.**

| Script | Command |
|---|---|
| `pnpm playground` | `vite --config playground/vite.config.mjs` |
| `pnpm playground:build` | `vite build --config playground/vite.config.mjs` |
| `pnpm playground:preview` | `vite preview --config playground/vite.config.mjs` |

`pnpm typecheck` also runs `tsc --noEmit -p playground`.

**Isolation from the instance build.** Nothing in `playground/` is imported by `src/` or read by `now-sdk build`. The
only dependency on the app is the CSS entry.

**Dependencies.** `vite` 8.4.4 and `@vitejs/plugin-react` 6.3.1, both exact devDependencies.

**Verify.**

```sh
pnpm playground:build                       # exit 0; ends with "built in …ms"
head -c 40 playground/dist/index.html | grep -ci doctype   # prints 0 (no doctype)
grep -c ':where(\*):hover' playground/dist/assets/*.css    # prints 1 or more
grep -c '\.btn-primary' playground/dist/assets/*.css       # prints 1 or more
pnpm typecheck && pnpm test                 # both exit 0
pnpm build && sha256sum src/client/generated/tailwind.css  # same hash before and after the playground work
PLAYGROUND_PORT=5199 pnpm playground        # then: curl -s http://localhost:5199/ returns the HTML
# Ctrl+C stops it; afterwards pgrep -f '[t]ailwindcss.*playground' prints nothing
```
