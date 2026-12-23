# Rules and skills for coding agents

`.claude/rules/` holds the coding rules for this boilerplate. `.claude/skills/` holds two vendored skills: daisyUI's official skill and Vercel's React best practices. Together they keep code written by an agent consistent with this project: the same classes, the same ServiceNow limits and the same React habits as the code already here.

## Why

- Agents default to habits that break this project: custom CSS, hex colours, `dark:` overrides, CDN links, `Array.from`, effects for derived state.
- Rules live in `.claude/rules/` with `paths:` frontmatter, so each loads only when Claude reads a matching file. CLAUDE.md always loads and cannot be scoped, so it keeps the project overview, not rules.
- Research (2026-12-14): daisyUI publishes an official skill (MIT, in its GitHub repo) and a paid "Blueprint" MCP server, which we do not use. Tailwind Labs publishes no agent skill and no `llms.txt`. The React team's skills (`react/react`, `reactjs/react.dev`) are for maintaining React and its docs, not for building apps. Vercel's `react-best-practices` is the most used React skill; it is third-party and partly Next.js-specific, and was included at the maintainer's request.
- Alternatives rejected: installing the daisyUI skill as a Claude plugin (it follows upstream `master`, which can move past the daisyUI version pinned in `package.json`); third-party Tailwind skills (none official).

## Rules

| File | Loads for | Covers |
|---|---|---|
| `code-quality.md` | `src/**/*.{ts,tsx,mjs}`, `scripts/**/*.mjs`, `e2e/**/*.ts`, `now.*.mjs`, `playground/**/*.{ts,tsx,mjs}` | Writing code, checks before a change is done, secrets |
| `css.md` | `src/client/styles/**/*.css`, `scripts/check-css.mjs` | What goes in `app.css`: tokens, themes, `var()` fallbacks, required classes, deploy cache, the playground's CSS entry |
| `html-a11y.md` | `src/client/**/*.{tsx,html}`, `playground/**/*.{ts,tsx,html}` | Semantic elements, names and labels, keyboard and focus, state and contrast |
| `react-tsx.md` | `src/client/**/*.{ts,tsx}`, `playground/**/*.{ts,tsx}` | Rules of React, effects, components and types, project conventions, the Vercel skill |
| `servicenow-runtime.md` | `src/client/**/*` | Prototype.js limits, page and CSS quirks in quirks mode, query-string routing |
| `playground.md` | `src/client/pages/components/**`, `src/client/pages/samples/**`, `src/client/categories/**`, `src/client/components/**`, `src/client/styles/**`, `playground/**` | Keeping the playground in step with the showcase, and the checks to run after a change |
| `styling.md` | `src/client/**/*.{ts,tsx,html,css}`, `playground/**/*.{ts,tsx,html}` | Order of preference for classes, the never-list, themes, the daisyUI skill |

## Precedence

- Project rules win over the vendored skills. `.claude/skills/VENDORED.md` says so too.
- `styling.md` lists the parts of the daisyUI skill that do not apply: the install guide (CDN links, `npm i daisyui@latest`, `tailwind.config.js`), the `picsum.photos` placeholder images, and the body classes on `body`.
- `react-tsx.md` lists the Vercel rules that do not apply: `server-*`, `async-api-routes`, `async-suspense-boundaries`, `rendering-hydration-*`, `bundle-dynamic-imports`, `bundle-barrel-imports`, `client-swr-dedup`, `toSorted()`, and the `Array.from(` and `for…in` examples.
- One topic has one owner file. Class choice is in `styling.md`. What goes in `app.css` is in `css.md`. Runtime limits are in `servicenow-runtime.md`. React and TypeScript are in `react-tsx.md`. Markup and accessibility are in `html-a11y.md`. Checks and secrets are in `code-quality.md`. When two files touch the same topic, the owner wins.

## Updating the vendored skills

1. Pick the new upstream commit. Download its tarball into a new, empty folder outside the repo: `gh api repos/<owner>/<repo>/tarball/<sha> > file.tar.gz`, then extract it there.
2. Replace the folder under `.claude/skills/` wholesale. Do not merge file by file.
3. Update the commit and the file count in `.claude/skills/VENDORED.md` (`find <dir> -type f | wc -l`).
4. Re-read the skill for new conflicts with `.claude/rules/`, and add an override line to the matching rule file.
5. For the daisyUI skill, check that `metadata.version` in its `SKILL.md` still matches the `daisyui` version in `package.json`.

## Adding a rule

- One topic per file. Check the existing files for the same topic first.
- Always add `paths:` frontmatter with the smallest glob that fits.
- Write imperative one-instruction bullets. Pair each "never" with what to do instead.
- Keep each file under 200 lines.
- Update the table in this doc in the same commit.

## Verify

- `ls .claude/rules` lists the seven files.
- `head -5 .claude/rules/*.md` shows a `paths:` block in each.
- In a new Claude Code session, open `src/client/App.tsx` and ask "which rules apply to this file?". It should list styling, react-tsx, html-a11y, code-quality and servicenow-runtime, and not css.
- `/skills` lists `daisyui` and `vercel-react-best-practices`.
- `pnpm typecheck` and `pnpm test` still pass. The rules change no code.
