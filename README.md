# Tailwind CSS + daisyUI in a ServiceNow app

This is a ServiceNow scoped app (`x_2350307_twdaisy`) built with the ServiceNow SDK (`now-sdk`). It shows how to run Tailwind CSS 4 and daisyUI 5 inside the SDK build and deploy flow, with a React 19 and TypeScript UI page that lists every daisyUI component as its own page.

It is for developers who want Tailwind and daisyUI in their own `now-sdk` app. Copy the build pieces, then follow the checklist in [docs/tailwind-daisyui-integration.md](docs/tailwind-daisyui-integration.md).

![Showcase home page in the sand theme, with the sidebar expanded](docs/images/showcase.png)

## What you get

- Tailwind runs before Rollup in the SDK prebuild hook (`now.prebuild.mjs`). The SDK has no PostCSS step, so Tailwind runs as a separate CLI step.
- The generated CSS is purged to the classes the app uses and minified. The SDK packages it into the scope. On the instance it is served from `/uxta/`. There are no CDN links and no manual uploads.
- `pnpm dev` runs Tailwind in watch mode, so a class change shows up without a restart.
- 68 component pages, one for each daisyUI component, and a home page. Each page is a `?component=<slug>` URL inside one UI page.
- Four themes: `light`, `dark`, `sand` and `sand-dark`. The Sand themes use the colours captured from ServiceNow's Employee Slate (Lux) experience. See [docs/sand-theme.md](docs/sand-theme.md).
- A shell laid out like ServiceNow's Employee Slate: a collapsible rail that lists every page with its icon, and a phone menu. See [docs/showcase-shell.md](docs/showcase-shell.md).
- A CI workflow that needs no instance (`.github/workflows/ci.yml`), and a browser suite (`pnpm e2e`) that checks the themes, routing, hover effects and layout.
- A local component playground (`pnpm playground`) that shows every component and variation, and the sample pages as templates, with no instance. Its sync check runs in `pnpm test`, and its browser suite runs in CI. See [docs/playground.md](docs/playground.md).

## Quick start

Prerequisites:

- Node 24 (CI uses Node 24).
- pnpm 12. The version is set in the `packageManager` field of `package.json`. Corepack reads it, and so does `pnpm/action-setup` in CI.
- A ServiceNow instance where you can install scoped apps, for deploy only.

```sh
pnpm install
pnpm build
pnpm check:css
pnpm test
```

Deploy to an instance:

```sh
npx now-sdk auth --add
pnpm run deploy
```

Use `pnpm run deploy`. Do not use `pnpm deploy`, which is a pnpm built-in and does something else.

Then open `https://<instance>/x_2350307_twdaisy_showcase.do`.

After a deploy that changes CSS, the instance can keep serving the old stylesheet. Open `https://<instance>/cache.do` while logged in as an admin to flush the cache. Use this on a dev instance only. See [docs/tailwind-daisyui-integration.md](docs/tailwind-daisyui-integration.md#servicenow-page-runtime-quirks), quirk (d).

## Using your own instance

The scope must start with the instance's vendor prefix, `x_<company code>_<name>`, at most 18 characters. The company code is the value of the `glide.appcreator.company.code` system property. If the prefix does not match, the install fails with `Unable to install third party application`. Set the scope in `now.config.json`. The rename steps are in the Troubleshooting section of [docs/tailwind-daisyui-integration.md](docs/tailwind-daisyui-integration.md#troubleshooting). Follow them there.

## Commands

| Command | What it does |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm build` | Run Tailwind, then the Rollup client build, then the SDK build (`now-sdk build`) |
| `pnpm check:css` | Check the built CSS (run after `pnpm build`) |
| `pnpm test` | Unit tests for the CSS rewrites, and the Prototype.js source scan |
| `pnpm typecheck` | Type check the app and the e2e suite (`tsc --noEmit`) |
| `pnpm dev` | Local dev server, proxied to the instance (`now-sdk run dev`) |
| `pnpm run deploy` | Deploy to the instance (`now-sdk install`) |
| `pnpm e2e` | Browser suite (Playwright). Against an instance, see [docs/e2e.md](docs/e2e.md) |
| `pnpm exec now-sdk build --frozenKeys` | CI build. Fails if the generated IDs would change |
| `npx now-sdk auth --add` | Store the instance credential for deploy and dev |

## Project layout

```
now.config.json        SDK config: scope, scope ID, packaging
now.prebuild.mjs       Prebuild hooks: Tailwind, then the Rollup client build
now.dev.mjs            Dev hooks: Tailwind watch, then the Rollup watch build
now.tailwind.mjs       Tailwind helpers, the CSS rewrites and the minifier plugin
src/client/            React + TypeScript client
  styles/app.css       Tailwind entry: daisyUI plugin and themes
  categories/          Component entries (one file per group)
  pages/components/    One page per daisyUI component
src/fluent/            ServiceNow metadata in TypeScript (the UI page record)
scripts/               check-css.mjs, the CSS rewrite and source-scan tests
e2e/                   Playwright browser suite
docs/                  Design notes, how-to and troubleshooting
.github/workflows/     CI
```

## Documentation

- [docs/tailwind-daisyui-integration.md](docs/tailwind-daisyui-integration.md): why the build is shaped this way, the ServiceNow page quirks, the copy checklist and troubleshooting.
- [docs/showcase-app.md](docs/showcase-app.md): the shell, routing with query strings, the theme switcher and the component registry.
- [docs/sand-theme.md](docs/sand-theme.md): the Sand light and dark themes, their source tokens and the mapping to daisyUI.
- [docs/showcase-shell.md](docs/showcase-shell.md): the Employee Slate layout the showcase uses (the rail, the phone menu, the breakpoints) and the values taken from the runtime capture.
- [docs/e2e.md](docs/e2e.md): the Playwright suite, what each spec covers, and how to run it on an instance.
- [docs/typescript-conversion.md](docs/typescript-conversion.md): how the SDK JavaScript template was converted to TypeScript.

## ServiceNow gotchas

These are problems from the ServiceNow page runtime. Most of them do not show on the local dev server, so they are easy to miss until the page runs on the instance.

- UI pages run in quirks mode, so a bare `:hover` matches only links. The build rewrites these selectors. See [the quirks section](docs/tailwind-daisyui-integration.md#servicenow-page-runtime-quirks), (a).
- The instance loads Prototype.js, which replaces `Array.from` and breaks `for...in` loops. Do not use either in `src/client`. See [the quirks section](docs/tailwind-daisyui-integration.md#servicenow-page-runtime-quirks), (b).
- The platform's global theme CSS paints `html` and `body` white. One unlayered rule in `app.css` fixes this. See [the quirks section](docs/tailwind-daisyui-integration.md#servicenow-page-runtime-quirks), (c).
- The `/uxta/` endpoint caches the stylesheet across deploys. Flush the cache after a CSS change. See [the quirks section](docs/tailwind-daisyui-integration.md#servicenow-page-runtime-quirks), (d).
