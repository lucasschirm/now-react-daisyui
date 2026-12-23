---
paths:
  - "src/client/pages/components/**"
  - "src/client/pages/samples/**"
  - "src/client/categories/**"
  - "src/client/components/**"
  - "src/client/styles/**"
  - "playground/**"
---

<!-- Owner of: keeping the local playground (playground/) in step with the showcase. Playground file shape and checks: docs/playground.md. -->

# Local component playground

- When a showcase component page changes (markup, classes, sections, title, description, intro or docs link), make the same change in `playground/components/<slug>.tsx` in the same commit.
- A new showcase page needs a new `playground/components/<slug>.tsx` and its entry in the matching `playground/categories/*.ts` file.
- A new sample page (`src/client/pages/samples/`) needs its verbatim copy under `playground/pages/samples/` and an entry in `playground/templates.ts`.
- A removed or renamed page or section needs the same change in the playground, or `pnpm test` fails.
- Mark a variation that exists only in the playground with `extra: true`; never mark a showcase section that way.
- When a copied component calls an instance API, add a handler for it to `playground/mock-api.mjs`; never change the copied fetch code.
- Files under `playground/components/<folder>/` and `playground/pages/`, and `playground/components/DemoSection.tsx`, are verbatim copies of showcase helpers, listed in `playground/mirrors.json`. When the source changes, copy it over the copy in the same commit. A new helper copy gets a `mirrors.json` entry.
- Never import from `src/client` in playground code. The only exception is the CSS entry, `playground/styles/playground.css`, which imports `src/client/styles/app.css`.
- Copy markup verbatim, and wrap several children in a fragment, never in a `div`, so the copy matches the showcase.
- Run `pnpm typecheck`, `pnpm test` (it includes `check:playground`) and `pnpm e2e:playground` after the change.
- Fix the playground when `check:playground` fails, never the check.
- Read `docs/playground.md` for the file shape, the slug rule and the troubleshooting list.
