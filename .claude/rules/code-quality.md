---
paths:
  - "src/**/*.{ts,tsx,mjs}"
  - "scripts/**/*.mjs"
  - "e2e/**/*.ts"
  - "now.*.mjs"
  - "playground/**/*.{ts,tsx,mjs}"
---

<!-- Owner of: general code quality and the checks to run. React specifics live in react-tsx.md. -->

# Code quality

## Writing code

- Give each file one responsibility; split a file when a second concern appears instead of growing it.
- Name things for what they do (`bringActiveIntoView`, `isDarkTheme`); never use `data`, `temp`, `helper` or single letters outside short loops.
- Delete dead code, unused exports and commented-out blocks; git keeps the history.
- Put a comment only where the code cannot say why (a platform quirk, a captured pixel value); never narrate what the next line does.
- Pin new dependencies to an exact version in `package.json` (`"lucide-react": "1.78.0"`) and ask before adding one.
- Keep `strict` TypeScript errors at zero; never add `// @ts-ignore` or `// @ts-expect-error` without a comment naming the upstream cause.

## Before you call a change done

- Run `pnpm typecheck` and `pnpm test`.
- Run `pnpm build && pnpm check:css` when a class, a page or `app.css` changed.
- Commit `src/fluent/generated/keys.ts` whenever `pnpm build` changes it; CI's `now-sdk build --frozenKeys` fails otherwise.
- Run `pnpm e2e` for a change to the shell, routing, theming or a page's behaviour, and add a test for the new behaviour (`docs/e2e.md`).
- Update the doc in `docs/` that covers the change, in the same commit (CLAUDE.md, "document every implementation").

## Secrets

- Never write a password, token or instance credential into a file, test, commit, issue or PR; read it from the now-sdk encrypted store or an environment variable at runtime.
