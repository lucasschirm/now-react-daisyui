# Browser end-to-end suite

The suite drives the showcase in a real browser with Playwright. It covers what the unit checks cannot see: theming,
routing, hover behaviour, the quirks mode of a ServiceNow UI page, Prototype.js on the instance, and layout at phone width.
Run it with `pnpm e2e`.

## Why

- **Theming** is applied by `data-theme` and CSS variables. A build can pass every check and still paint a theme wrong.
  The suite picks each theme in the rail's Theme menu, reloads, and compares the page and primary button colours with the theme's own
  tokens. The Sand themes are also pinned to literal values, so a changed token fails even when the probe still matches.
- **Routing** is query-string only (`?component=<slug>`). Only a browser shows that a sidebar link renders its page,
  that back and forward work, and that no `#` appears in the URL.
- **Hover** depends on CSS selectors that a page in quirks mode does not match (see
  `docs/tailwind-daisyui-integration.md`, "ServiceNow page runtime quirks"). Only a real pointer in a real browser shows
  whether Hover Gallery and Hover 3D react.
- **Prototype.js** and **the platform's theme CSS** exist only on the instance. The dev server does not load them, so
  the instance-only tests (`e2e/runtime.spec.ts`) check them on the instance.
- **Layout at 375px** is where pages overflow sideways or the phone menu breaks. Every page is checked at both widths.

The unit checks (`pnpm test`) and the build checks (`pnpm check:css`) stay as they are. The suite is in addition to them.

## Layout

```
playwright.config.ts          one chromium project, webServer or instance login, reporter, workers
e2e/
  tsconfig.json               Node types for the suite only, so src/ never sees Node globals
  helpers.ts                  pageUrl(slug), componentSlugs(), collectErrors(page), isInstanceUrl()
  themePreference.ts          the `test` every spec imports: mocks the user's theme preference per test (see below)
  renderCounter.ts            counts component renders by display name, through a minimal React DevTools hook
  global-setup.ts             instance only: logs in and saves e2e/.auth/state.json
  shell.spec.ts               rail (1440px), tablet overlay (900px), phone menu (390px), theme controls, routing, page header
  pages.spec.ts               every component page at 1280px and 375px (one test per slug and width)
  dashboard.spec.ts           the Dashboard sample page: filters, sorting, selection and both drawers
  typeahead.spec.ts           the Typeahead page: debounce, loading, abort, onPopoverOpened, pagination, multiple selection (db_image stubbed)
  interactions.spec.ts        hover, modal, tabs, toast, OTP focus, pagination, theme controller
  loading.spec.ts             the loading overlay: no unstyled frame, no first-load transitions, theme before reveal,
                              progress-bar role and inert page, error, timeout and no-JavaScript fallbacks, reduced
                              motion (docs/page-loading.md)
  runtime.spec.ts             instance only: quirks mode, Prototype.js, served CSS, Array.from regression, preloads,
                              one download per file, platform script errors, the real theme preference round trip
```

The theme is the ServiceNow user preference `x_2350307_twdaisy.theme`, and every test runs as the same user on four
workers, so a real preference would leak between tests. Specs import `test` and `expect` from `./themePreference`, whose
automatic fixture `themePreference` mocks it per test:
- it answers `GET` and `PUT /api/x_2350307_twdaisy/theme` from a store;
- on an instance, it also renders the store into `<html data-theme>`, as the server's Jelly block does.

Set `themePreference.theme = 'sand'` before `page.goto` to start in a theme, and read `themePreference.theme` or
`.saved` to check what the page saved. On the dev server the HTML is not rewritten: a document served by
`route.fulfill` counts as public to Chromium, which then blocks the dev server's livereload script on localhost, and the
page reads the theme through `GET` there anyway. Only `runtime.spec.ts` uses the real preference, and it restores it.

`componentSlugs()` reads `slug: '...'` from `src/client/categories/*.ts`, so a new page is covered without a list in the
test. `pages.spec.ts` creates one test per page and width, so a failure names the page, for example
`hover-gallery @ 375px`.

## Running it

### Against the local dev server (default)

When `E2E_BASE_URL` is not set, the config starts `pnpm dev` at `http://localhost:3000` and reuses a server that is
already running there. The dev server proxies to the instance, so it needs now-sdk instance credentials:

```sh
export SN_SDK_KEY_SOURCE=env SN_SDK_ENCRYPTION_KEY="$(cat ~/.config/now-sdk/encryption.key)"
pnpm e2e
```

Instance-only tests are skipped. The run prints the `list` reporter summary.

The reused server is whatever listens on port 3000, even another worktree's `pnpm dev`; the suite then tests that
worktree's code. When port 3000 is taken, `pnpm dev` picks another port (it prints `dev-server listening on ...`). Run
your own `pnpm dev` and point the suite at it with `E2E_BASE_URL=http://localhost:<port>/ pnpm e2e`. `pnpm build`
writes the production `index.html` into `dist/static`, the folder the dev server serves, so restart `pnpm dev` after a build.

### Counting renders

`renderCounter.ts` installs a minimal `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` with `page.addInitScript` (call
`installRenderCounter(page)` before `goto` or `reload`). React calls its `onCommitFiberRoot` after every commit, in
development and production builds. A fiber counts as rendered when it is new or its props object changed (a `memo` bailout
keeps the old props object); a subtree React did not clone is skipped, as React DevTools does. Components are found by
`displayName`, which a component must set explicitly because production builds minify function names
(`TypeaheadOption.displayName = 'TypeaheadOption'`). `resetRenderCount(page)` and `renderCount(page, name)` read it.

### Against an instance

Deploy first (`pnpm run deploy`). If the CSS changed, open `https://<instance>/cache.do` as an admin before the run, or the
instance serves the previous stylesheet and the theme tests fail (see `docs/tailwind-daisyui-integration.md`, "ServiceNow
page runtime quirks", (d)). Expected result: `282 passed`, `1 skipped` (the dev-only theme fallback test).

The shell tests open each page through `gotoShell` (in `e2e/shell.spec.ts`). It waits until the rail nav is `position: absolute`, which only the shell's CSS gives it, so the test does not interact before the stylesheet applies. On the instance the `/uxta/` CSS can land after the first React render.

Set `E2E_BASE_URL` to the showcase UI page and give the login through the environment. Never put credentials in a file
that is committed:

```sh
E2E_BASE_URL='https://<instance>.service-now.com/x_2350307_twdaisy_showcase.do' \
E2E_USER='<user>' E2E_PASSWORD='<password>' \
pnpm e2e
```

`e2e/global-setup.ts` logs in at `<origin>/login.do` (fields `#user_name`, `#user_password`, button `#sysverb_login`)
and saves the session to `e2e/.auth/state.json`, which is gitignored. The runtime tests run only in this mode.

### Chromium

The suite is pinned to `@playwright/test@1.66.0`, which expects its own Chromium build. To use a Chromium that is already
installed, set `E2E_CHROMIUM_PATH` to its executable. Without it, Playwright uses its own download. Nothing in the
suite installs a browser by itself.

### Headed runs

The hover tests use a real pointer and pass in headless Chromium. A headed run is only needed to watch them:
`pnpm e2e --headed`.

## Playground suite

`pnpm e2e:playground` runs the suite for the local component playground (`playground/`, see `docs/playground.md`). It is
separate from `pnpm e2e` and its config (`playwright.playground.config.ts`), so it needs no instance and no credentials.
It starts `pnpm playground` on `PLAYGROUND_PORT` (default `5173`), or `pnpm playground:preview` when `CI` is set, and it
uses the same `E2E_CHROMIUM_PATH` as the instance suite. Its specs are in `playground/e2e/`, and the instance suite's
`testDir` does not include them.

```sh
pnpm e2e:playground    # Expected: "N passed" with no failures, and no skipped tests
```

CI runs it too, in the `playground` job of `.github/workflows/ci.yml`, against the built copy (`vite preview`). Any failed
test fails that job. The job needs no secrets. See `docs/playground.md`, section 6.

## Why the instance suite is not in CI

CI (`.github/workflows/ci.yml`) needs no instance and no credentials, so it cannot run this suite. The dev server needs
instance credentials for its proxy, and the instance-only tests need an instance login. Running it in CI would mean
storing those secrets in the repository settings. The suite is run by hand, or by the controller against an instance,
before a change is considered done.

## Adding a test for a new page

1. Add the page and its registry entry, as `docs/showcase-app.md` describes. `pages.spec.ts` picks up the slug
   automatically and checks it at both widths.
2. If the page has behaviour a user performs (a click, a hover, typing, a dialog), add a test to
   `e2e/interactions.spec.ts`. Use `pageUrl('<slug>')`, and prefer roles and labels over CSS classes.
3. If the page depends on the ServiceNow runtime (Prototype.js, the platform's theme CSS, quirks mode), add a case to
   `e2e/runtime.spec.ts`. It runs on an instance only.
   A test at phone width that resizes the viewport runs desktop Chromium, which ignores the page's viewport meta tag.
   To check what a phone really does, emulate a device as the `phone device` block in `e2e/shell.spec.ts` does
   (`devices['iPhone 13']` without its `defaultBrowserType`).
4. Run `pnpm typecheck` (it checks `src/` and, through `e2e/tsconfig.json`, the suite) and `pnpm e2e`. A test that passes only because it checks nothing is a bug: check that it fails
   when the behaviour is broken.

## Verify

`pnpm e2e` against the dev server passes every test and skips the 6 instance-only ones, in about a minute and a half.
The dev server always listens on port 3000 (hard-coded in the SDK), and the config reuses a server already there. When
another checkout's `pnpm dev` holds that port, the suite runs against that checkout's code. Check with
`ss -ltnp | grep :3000` before trusting a dev run. The regression checks used when the suite was written:

- Remove `cssCompatPlugin()` from `now.dev.mjs`. The Hover Gallery test fails, because `:hover` no longer matches in
  quirks mode.
- Change `--color-primary` for the sand theme in `src/client/styles/app.css`. The sand theme test fails on its literal
  colour.

Revert each change after the check.
