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

## 3. Use

Start the playground and open it in a browser:

```sh
pnpm playground        # http://localhost:5173/, with hot reload
```

- **Navigation.** The sidebar lists every component by category. Opening a component shows all of its variations. A
  variation in the sidebar shows that variation alone, and "Show all" returns to the component.
- **Phone.** Below the `lg` breakpoint the sidebar is a drawer, opened with the Menu button. Picking a link closes it.
- **URLs.** Query strings only: `?component=<slug>` and `?component=<slug>&variation=<slug>`, for example
  `?component=button&variation=sizes`. The home page is `/`. An unknown component or variation shows a "Not found" page
  (it does not fall back to the home page), so a stale link is visible.
- **Theme.** The select in the navbar offers System (no `data-theme`, so the browser's preference decides, as on the
  instance), Light, Dark, Sand and Sand dark. The choice is stored in this browser's `localStorage` under
  `playground-theme`. Nothing is sent anywhere and there is no REST call. Storage can be unavailable (private windows,
  blocked site data); the theme then applies for the page view only.
- **Built copy.** `pnpm playground:build` writes `playground/dist/`, and `pnpm playground:preview` serves it. Both use
  `PLAYGROUND_PORT`. CI runs the built copy.

## 5. How it is built

**Folder layout.**

```
playground/
  index.html            no doctype (quirks mode, like a ServiceNow UI page); <div id="root">; loads ./main.tsx
  main.tsx              imports ./generated/tailwind.css and renders <App />
  App.tsx               the shell: navbar, theme select, sidebar drawer, and the view for the URL
  routing.ts            query-string router (?component=, &variation=) and navigate()
  theme.tsx             the four themes, the System choice and the playground-theme storage key
  registry.ts           the types, and the component list combined from categories/ in showcase order
  categories/*.ts       one file per showcase category, listing its components
  components/<slug>.tsx one file per component: its summary, docs link and variations (each with a Render)
  shell/                Sidebar, HomeView, ComponentView, VariationFrame, ThemeSelect, PlaygroundLink, NotFound
  e2e/                  the Playwright specs (their config is playwright.playground.config.ts, at the repo root)
  styles/playground.css the Tailwind entry: imports src/client/styles/app.css, adds @source for playground/
  vite.config.mjs       the Vite config (see below)
  tsconfig.json         extends the root tsconfig; includes playground/ only
  env.d.ts              declares *.css modules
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

## 6. Checks

**Browser suite.** `pnpm e2e:playground` runs `playground/e2e/` with Playwright (its own config,
`playwright.playground.config.ts`). It needs no instance and no credentials. Locally it starts `pnpm playground`; with
`CI` set it starts `pnpm playground:preview` instead, so CI tests the built copy. `PLAYGROUND_PORT` sets the port (default
`5173`). The server is not reused: a port that is already taken fails the run. Set `E2E_CHROMIUM_PATH` to use an installed
Chromium, or run `pnpm exec playwright install chromium`.

- `shell.spec.ts`: the home page lists every component; the page is in quirks mode (`document.compatMode`); the hover
  rewrite (`:where(*):hover`) is in the loaded CSS; a utility used only in `playground/shell/` is generated; unknown
  component and variation slugs show "Not found"; the theme select sets `data-theme`, keeps it across a reload and
  removes it for System; System follows a dark OS; a sidebar link changes the URL without a reload; on a phone
  (390px) picking a link closes the drawer; the shell logs no errors.
- `variations.spec.ts`: for every file in `playground/components/`, the component page shows at least one variation with
  content, and each variation's own URL shows exactly one frame with that id, with no errors.

**Sync check.** `pnpm check:playground` compares the playground with the showcase, from source text only (no browser and
no instance). It reads each `src/client/categories/*.ts` file (except `sample-pages.ts`), takes the slug, name and
category of each entry and the `<DemoSection title="...">` titles of its page, then loads `playground/registry.ts` with
Vite's SSR loader and compares the two. It runs in about 0.5 seconds. It catches:

- a showcase component with no playground component of the same slug (**missing component**);
- a playground component with no showcase page (**orphan component**);
- a showcase section with no playground variation of the same name (**missing variation**);
- a playground variation that is not a showcase section and is not marked `extra: true` (**unmarked stale variation**,
  so a section renamed or removed in the showcase cannot leave a stale copy behind);
- a different name or category for a component (**name or category mismatch**).

A variation the showcase does not have on purpose (an edge case added for the playground) is marked in its registry
entry with `extra: true`. Nothing else may differ. The check exits 1 and prints one line per problem; the fix is always
in `playground/`, never in the check. `pnpm test` runs the unit tests of the comparison
(`scripts/test-check-playground.mjs`), not the check itself.

Example output, from a run where the button variation "Colors" was renamed to "Colours" in
`playground/components/button.tsx`, with every component present:

```
check-playground failed with 2 problem(s):
  component "button": showcase section "Colors" has no playground variation
  component "button": variation "Colours" is not a showcase section and is not marked extra: true (renamed or removed in the showcase?)
Update playground/ to match the showcase (docs/playground.md). Never edit this check to make it pass.
```

**E2E hooks.** The specs select by these data attributes, not by text or tags, because component markup contains its own
headings and links:

| Attribute | Where | Meaning |
|---|---|---|
| `data-playground-variation="<component>/<variation>"` | `VariationFrame`, on the frame's `section` | one variation's frame |
| `data-playground-variation-content` | `VariationFrame`, on the wrapper around the variation's children | the content, which has a child element |
| `data-playground-not-found` | `NotFound` | the not-found message |
| `data-playground-component-heading` | `ComponentView`, on the component's `h1` | the component name |
| `data-playground-menu-toggle` | `App`, on the navbar's Menu label | opens the phone drawer |

**Type check.** `pnpm typecheck` also checks `playground/` and `playground/e2e/`.
