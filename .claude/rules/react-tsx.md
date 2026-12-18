---
paths:
  - "src/client/**/*.{ts,tsx}"
  - "playground/**/*.{ts,tsx}"
---

<!-- Owner of: React and TypeScript in the client. Based on react.dev "Rules of React" and "You Might Not Need an Effect". -->

# React 19 + TypeScript

## Rules of React

- Keep render pure: no writes to the DOM, storage, module variables or props during render; do them in an event handler or an effect.
- Call hooks only at the top level of a component or a `use*` hook; never inside a condition, loop, callback or after an early `return`.
- Never mutate state or props; create a new value (`[...items, next]`, `{ ...row, done: true }`, `[...list].sort()`).
- Never call a component as a function (`Page()`); render it as `<Page />`.
- Never define a component inside another component; move it to module level, because React remounts it on every render.

## Effects

- Use `useEffect` only to sync with something outside React: a DOM API, `matchMedia`, `ResizeObserver`, a timer, storage events.
- Compute values derived from props or state during render, not in an effect plus `setState`.
- Put logic that answers a user action in the event handler, not in an effect that watches state.
- Return a cleanup from every effect that subscribes, listens, observes or starts a timer.
- List every value the effect reads in its dependency array; never silence a missing dependency, restructure instead.
- Use `useLayoutEffect` only for measuring layout before paint (as `Shell.tsx` does); otherwise use `useEffect`.

## Components and types

- Write function components only.
- Type props explicitly: inline (`{ name }: { name: 'menu' | 'menu-close' }`) for one or two props, a named `type <Name>Props` above the component for more.
- Annotate a component's return type as `JSX.Element`, as the existing components do.
- Never use `any`; use `unknown` and narrow it, or write the real type.
- Never use the non-null `!` without a comment saying why the value cannot be null; prefer an early return.
- Give list items a stable `key` from the data (`slug`, `id`); use the index only for a static list that never reorders.
- Use `useId()` for `id`/`htmlFor`/`aria-*` pairs instead of hard-coded ids in reusable components.
- Use `useMemo`/`useCallback`/`memo` only when a measured re-render or an effect dependency needs a stable value; do not wrap by default.

## This project

- Navigate with `RouteLink` and query strings (`?component=<slug>`); never use hash routes or `window.location` assignments (see CLAUDE.md, Routing).
- Read the route with `useRouteParam`; do not add a router library.
- Add a page by adding one entry to its `categories/*.ts` file, with a Lucide icon no other page uses.
- Wrap every `localStorage`/`sessionStorage` access in try/catch (use `components/shell/storage.ts`); it throws in some iframes and private windows.
- Import Lucide icons by name from `lucide-react` (`import { House } from 'lucide-react'`); Rollup tree-shakes them, and deep paths have no types.

## The vendored Vercel skill

`.claude/skills/vercel-react-best-practices/` is Vercel's React performance guide. Use its client-side rules (`rerender-*`, `rendering-*`, `js-*`, `client-event-listeners`, `client-passive-event-listeners`, `advanced-*`). Where it disagrees with this project, this file wins:

- Skip `server-*`, `async-api-routes`, `async-suspense-boundaries` for streaming, and `rendering-hydration-*`: this is a client-only UI page with no server rendering.
- Skip `bundle-dynamic-imports` (`next/dynamic`) and `bundle-barrel-imports` deep paths; this is not Next.js, and Rollup tree-shakes named imports.
- Skip `client-swr-dedup`; do not add SWR or any data-fetching library without asking.
- Replace `toSorted()` with `[...arr].sort()`: `tsconfig.json` targets ES2022, which has no `toSorted` types.
- Never copy an `Array.from(` or `for…in` example from it (see `servicenow-runtime.md`).
