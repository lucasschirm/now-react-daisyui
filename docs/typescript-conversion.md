# TypeScript conversion

## Why

- This example targets TypeScript, so every later file in the app is `.ts` or `.tsx`.
- The starting point was the SDK's JavaScript template. The Incident Manager boilerplate (`app.jsx`, the incident components and services, and the `incident-manager` UI page) has been removed and replaced with a placeholder showcase page.
- `packageSourceCodeOnInstance` is `false` in `now.config.json`. Tailwind CSS cannot run on the ServiceNow instance, so an edit made on the instance would receive no CSS. Source is built locally and pushed from here instead.

## How

**Path taken:** manual fallback. `npx now-sdk init --template partial.typescript.react` is interactive: it opened a template picker, did not accept the template name as a flag, and was aborted with no changes to the repo. The scope and scopeId in `now.config.json` were never touched.

Files changed:

- `now.config.json`: `packageSourceCodeOnInstance` set to `false`. `scope` and `scopeId` unchanged.
- `package.json`: added the `typecheck` script (`tsc --noEmit`) and the devDependencies `typescript` (exact 7.0.2), `@types/react` 19.3.3 and `@types/react-dom` 19.3.0 (both exact pins, no `^`).
- `pnpm-lock.yaml`: updated by `pnpm add`.
- `tsconfig.json` (new): `jsx: react-jsx`, `strict: true`, `include: ["src"]`, so both `src/client` and `src/fluent` are type-checked.
- `src/client/tsconfig.json` (new): extends the root config and includes `.`. It stops the SDK build from warning that no tsconfig exists in `src/client`.
- `src/client/main.jsx` renamed to `src/client/main.tsx` and rewritten to render a placeholder heading with `createRoot`.
- `src/client/index.html`: rewritten to load `./main.tsx`. Keeps `<sdk:now-ux-globals>`.
- `src/client/html.d.ts` (new): ambient `declare module '*.html'` so the `.html` import in Fluent typechecks.
- `src/fluent/ui-pages/showcase.now.ts` (new): the UI page (`endpoint: x_tailwind_daisyui_showcase.do`, `direct: true`).
- `src/fluent/generated/keys.ts` (new, committed): the SDK registry that maps `Now.ID[...]` to stable sys_ids. Committing it keeps sys_ids stable across fresh clones; without it every clone would deploy records with new sys_ids.

Files deleted: `src/client/app.jsx`, `src/client/app.css`, `src/client/components/IncidentForm.{jsx,css}`, `src/client/components/IncidentList.{jsx,css}`, `src/client/services/IncidentService.js`, `src/fluent/ui-pages/incident-manager.now.ts`.

## Commands

- `pnpm typecheck`: runs `tsc --noEmit` over `src`. Expected to exit 0.
- `pnpm build`: runs `now-sdk build` (type check, then the client bundle). Does not deploy.
- Deploy is `pnpm run deploy`. Do not use `pnpm deploy`, which is a pnpm built-in.
