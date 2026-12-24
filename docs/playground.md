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
- *Importing the sample pages from `src/client/` for the Templates section.* It would break the rule that the playground
  imports only the CSS entry. Verbatim copies plus the mirrored-file check give the same result.
- *A template as a component with variations.* Its page would sit inside a demo frame and not look like a real screen.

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
- **Templates.** The last group in the sidebar and on the home page lists whole pages built from several components: the
  showcase's Sample Pages (the Dashboard and the Data Table View). A template opens as one live page under a header with its icon,
  title and subtitle, on the showcase shell's page surface. It has no variations, and its data is sample data.
- **Phone.** Below the `lg` breakpoint the sidebar is a drawer, opened with the Menu button (a real button, so Tab and
  Enter reach it). Opening the drawer moves focus to the first sidebar link, Escape closes it and returns focus to the
  Menu button, and picking a link closes it.
- **URLs.** Query strings only: `?component=<slug>` and `?component=<slug>&variation=<slug>`, for example
  `?component=button&variation=sizes`. A template is `?template=<slug>`, for example `?template=dashboard`. The home page is
  `/`. An unknown component, variation or template, or a URL with both a component and a template, shows a "Not found" page
  (it does not fall back to the home page), so a stale link is visible.
- **Theme.** The select in the navbar offers System (no `data-theme`, so the default applies: Sand, or Sand dark when the
  browser prefers dark, as on the instance), Light, Dark, Sand and Sand dark. The choice is stored in this browser's `localStorage` under
  `playground-theme`. Nothing is sent anywhere and there is no REST call. Storage can be unavailable (private windows,
  blocked site data); the theme then applies for the page view only.
- **Built copy.** `pnpm playground:build` writes `playground/dist/`, and `pnpm playground:preview` serves it. Both use
  `PLAYGROUND_PORT`. CI runs the built copy.

## 4. Adding or changing a component

**File shape.** One showcase page is one file, `playground/components/<slug>.tsx`, with the slug of its showcase entry.
The file has three parts:

- a `default` export of a `PlaygroundComponent` (`playground/registry.ts`): `slug`, `name`, `category`, `summary` (the
  page's intro paragraph), `docsUrl` (its daisyUI docs link) and `variations`;
- one `Variation` per showcase `DemoSection` after the `About the <Name>` card, in page order: `slug`, `name` (the section title, verbatim),
  `description` (the section description, verbatim) and `Render`;
- each `Render` is a module-level component that holds the section's markup, copied verbatim. Page-level state the
  section uses moves into its `Render`, so each variation stands alone.

**The `About the <Name>` card.** Every showcase page starts with a `DemoSection` titled `About the <Name>`, which holds the
intro and the docs link. Do not write that variation in the component file: `registry.ts` passes every component through
`withAbout` (`playground/about.tsx`), which puts it in front of the others, built from `name`, `summary` and `docsUrl`. It
is a normal variation, with its own URL (`?component=button&variation=about-the-button`), and the sync check compares it
like any other: a showcase page whose card is missing or titled differently is reported.

- *Why it is generated.* The showcase moved its intros into these cards while the playground was being written, so the sync
  check failed for all 69 components. The playground already had the text, in the page header. The card replaces that
  header text, so nothing is shown twice.
- *Rejected: an About variation in each component file.* It would repeat the `summary` and `docsUrl` of the same file 69
  times, and the copies could drift apart.
- *Rejected: making the check skip titles that start with "About the".* The playground would still differ from the
  showcase, and a renamed or missing card would go unnoticed.
- *Limits.* The sync check compares titles, not text, so an intro edit must still be copied to `summary` by hand. The link
  always reads `daisyUI <Name> documentation`; some showcase pages word it differently. `summary` is plain text, so inline
  markup in an intro (the `<code>` on the Radial progress page) is not kept.

**Where it is listed.** Add the export to its category file, `playground/categories/<category>.ts`, in showcase order.
Do not edit `registry.ts`: it only combines the category files.

**Variations.** A variation's `slug` is the kebab-case of the section title: lower case, every run of characters that is
not a letter or digit becomes `-`, and the ends are trimmed. It must be unique within its component. The slug forms the
URL (`?component=<slug>&variation=<slug>`) and the `data-playground-variation="<component>/<variation>"` hook.

**`extra: true`.** A variation the showcase does not have on purpose (an edge case added for the playground) is marked
`extra: true`. The sync check ignores it. Nothing else may be marked: a showcase section that is missing or renamed must
show up as a problem, not be hidden by the flag.

**Classes.** Full class names only, written in the source, as in the showcase: `'btn btn-primary'`, never
`` `btn-${color}` ``. Tailwind finds classes by scanning the text of `playground/`, so a class built at run time is
missing from the CSS (see Troubleshooting).

**Imports.** Nothing in `playground/` imports from `src/client/`, except the CSS entry, which is imported by
`playground/styles/playground.css`. The playground has its own copies of `ThemeProvider`, `RouteLink` and `DemoSection`
(`theme.tsx`, `shell/DemoLink.tsx`, `shell/VariationFrame.tsx`; the templates use the verbatim `components/DemoSection.tsx`). The copy of `RouteLink` is `DemoLink`, and the
component files use it for every link in a demo. It sets only `component` and keeps the other query parameters, so a
link in `?component=link&variation=default` stays on that variation. `shell/PlaygroundLink.tsx` is the shell's own link
(the sidebar, the home page, the not-found page and the "Show all" link), and it builds the whole query from the route.

**Helper copies.** A showcase helper that a playground demo needs (the Typeahead's files, for example) is copied
verbatim into `playground/components/<slug>/`, one folder per helper, and each copy is registered in
`playground/mirrors.json`: an array of `{ "copy", "source" }` pairs of repo-relative paths. The copy is byte for byte the
source; it is never edited to suit the playground. The `playground/components/<slug>/` folders are not scanned for
component files (the e2e suite and the registry read only the top level of `playground/components/`), so a helper
copy is never mistaken for a component. When the showcase source changes, copy it over the playground copy in the same
commit. Section 6 says what the check reports when the two differ.

**Templates.** A template is the playground's copy of a showcase sample page. To add one after adding the sample page
(`docs/showcase-app.md`, "Adding a sample page"):

1. Copy `src/client/pages/samples/<page>/` to `playground/pages/samples/<page>/`, verbatim. The playground path under
   `playground/` is the showcase path under `src/client/`, so the relative imports (`../../../components/…`) resolve to the
   playground's own copies without an edit.
2. Copy any shared helper it imports that is not there yet to the same path under `playground/components/`.
   A page that uses `RouteLink` also needs `hooks/useRouteParam.ts`, which is outside the folders the unregistered-copy check
   lists. No template uses it today.
3. Add a `mirrors.json` entry for every copied file.
4. Add an entry to `playground/templates.ts`: `slug`, `name`, `icon`, `subtitle`, `fill` and `Page`, as in `sample-pages.ts`.
   `fill: true` is set only for a full-height page, as in the showcase. A page without it can omit the key.

The `fill` flag makes the template fill the window instead of letting the window scroll. `shell/TemplateView.tsx` gives its root
`flex min-h-0 flex-1 flex-col`, and `App.tsx` gives the content `h-dvh min-h-[40rem]` with `main` as a flex column. The 40rem minimum
means a short window scrolls the page rather than squeezing it. The reason is in `docs/showcase-shell.md`, "Fill pages".

`shell/TemplateView.tsx` shows the page. It uses the copied `components/shell/pageHeader.tsx`, so a page that calls
`usePageHeader` changes the header while it runs, as the Dashboard's filtered count does. A capitalised file at the top of
`playground/components/` (`DemoSection.tsx`) is a helper copy; component files are named by slug, in lower case.

**The rule.** `.claude/rules/playground.md` loads when a showcase page, category file, shared component (`DemoSection` and
the rest of `src/client/components/`) or the styles change, and when a file under `playground/` is read. It says to change the playground in the same commit as the showcase, and
to fix the playground, never the check.

**Checklist for a change.**

1. Change the showcase page, then the matching `playground/components/<slug>.tsx`, in the same commit.
2. New page: add the file and its entry to the category file. Removed or renamed page or section: do the same change in
   the playground.
3. Run `pnpm typecheck`, `pnpm test` (it includes `pnpm check:playground`) and `pnpm e2e:playground`.
4. Run `pnpm check:playground` alone if only the sync check is needed. It prints the same messages as in section 6.

## 5. How it is built

**Folder layout.**

```
playground/
  index.html            no doctype (quirks mode, like a ServiceNow UI page); <div id="root">; loads ./main.tsx
  main.tsx              imports ./generated/tailwind.css and renders <App />
  about.tsx             withAbout: the "About the <Name>" variation of every component (see section 4)
  App.tsx               the shell: navbar, theme select, sidebar drawer, and the view for the URL
  routing.ts            query-string router (?component=, &variation=, ?template=) and navigate()
  theme.tsx             the four themes, the System choice and the playground-theme storage key
  registry.ts           the types, and the component list combined from categories/ in showcase order
  templates.ts          the Templates list: one entry per showcase sample page
  categories/*.ts       one file per showcase category, listing its components
  components/<slug>.tsx one file per component: its summary, docs link and variations (each with a Render)
  components/typeahead/ verbatim copies of the Typeahead's component and page helpers (see section 4)
  components/data-table/ verbatim copies of the DataTable component's four files only: DataTable.tsx, TablePagination.tsx, pageItems.ts and usePagination.ts (see section 4 and docs/data-table.md)
  components/shell/     verbatim copy of pageHeader.tsx, for the templates
  components/DemoSection.tsx  verbatim copy, for the templates (capitalised, so not a component file)
  pages/samples/<page>/ verbatim copies of the showcase's sample pages, shown as templates
  mirrors.json          the verbatim copies in components/ and pages/ and their showcase sources (see section 4)
  mock-api.mjs          the local handlers for the instance APIs the copied demos call (see "Instance APIs" below)
  shell/                Sidebar, HomeView, ComponentView, TemplateView, VariationFrame, ThemeSelect, PlaygroundLink, DemoLink, NotFound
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
  instance build, applied to the playground CSS), `@vitejs/plugin-react`, `playgroundTailwind()` and `mockApiPlugin()`
  (the local handlers for the instance APIs the copied demos call, see "Instance APIs").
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

**Instance APIs.** A copied demo may call an instance API verbatim: the Typeahead's `imageTable.ts` reads
`GET /api/now/table/db_image`. The playground has no instance, so `mockApiPlugin()` answers those calls under both
`pnpm playground` and `pnpm playground:preview`, through `configureServer` and `configurePreviewServer`. The copied fetch code
is never changed to suit the mock.

- What it covers: only `GET /api/now/table/db_image`. It answers the two `sysparm_query` shapes that `imageTable.ts`
  sends (`nameLIKE<text>^ORDERBYname^ORDERBYsys_id` and `ORDERBYname^ORDERBYsys_id`), with a case-insensitive
  substring match, the sort by name then `sys_id`, `sysparm_limit` and `sysparm_offset`, the `X-Total-Count` header,
  and a 150 ms delay so the loading states show. Any other query returns every row, sorted, because the encoded-query
  language is not implemented. The fixture is 120 generated image names, 20 of them repeated, with no randomness.
- The query logic is `queryImages()`, a pure function, tested by `scripts/test-playground-mock.mjs` (run by `pnpm test`).
- **A copied component that calls another instance API needs a handler in `playground/mock-api.mjs`.** Add a route
  there, with a test if its answer has logic. Never change the copied fetch code: the copy must match the showcase.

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
  (390px) picking a link closes the drawer, and the Menu button opens it from the keyboard (Tab, Enter), focus moves into
  the sidebar, and Escape closes it and returns focus to the Menu button; the shell logs no errors.
- `demo-links.spec.ts`: a link inside a variation keeps `variation` in the URL (for `link/default` and `menu/vertical`),
  and the page still shows exactly one variation frame.
- `data-table.spec.ts`: the Data Table's pagination (the summary, the page list, the ends and a page change), the native table
  properties on the `<table>`, the pinned header that stays while the rows scroll and takes the card colour in all four themes,
  a new page starting at the top, and the full-height layout at 1280px and 390px. See `docs/data-table.md`.
- `typeahead.spec.ts`: the lazy Typeahead lists the matches that `mock-api.mjs` returns for a search (status 200), and a
  pick sets the field and closes the list; scrolling the paged list to its end loads a second page;
  in the multiple selection variation, picks keep the list open, show as badges once closed, and a badge removes its pick.
- `data-table-view.spec.ts`: the Data Table View template: 10 of 14 incidents at first; the filter drawer edits a draft and changes the
  table only on "Apply filters" (the Filter button then shows its count); the four filters work, Clear all empties the draft; Close,
  Escape and the overlay discard it; with "Assigned to" open, Escape closes only the list; a filter or sort returns to page 1; the
  empty state; a row opens the record; at 1280x800 and 390x844 the card fills the window; at 1280x700 the header and pagination rows
  stay put while the rows scroll.
- `templates.spec.ts`: the home page and the sidebar list every template; each one opens from the sidebar with no errors and
  does not overflow a phone; it opens at the top from a scrolled home page; an unknown template, or a template together with a component, shows "Not found" and marks
  no sidebar link as current; on the
  Dashboard a filter updates the table and the header's subtitle, and both side panels open above the shell and close
  with Escape. The Dashboard's behaviour in depth is tested by `e2e/dashboard.spec.ts`.
- `variations.spec.ts`: for every file in `playground/components/`, the component page shows at least one variation with
  content after its `About the <Name>` card (which has the intro and a daisyUI link), and each variation's own URL shows
  exactly one frame with that id, with no errors.

**Sync check.** `pnpm check:playground` compares the playground with the showcase, from source text only (no browser and
no instance). It reads each `src/client/categories/*.ts` file (`sample-pages.ts` is compared with the templates), takes the slug, name and
category of each entry and the `<DemoSection title="...">` titles of its page, then loads `playground/registry.ts` with
Vite's SSR loader and compares the two. It runs in about 0.5 seconds. It catches:

- a showcase component with no playground component of the same slug (**missing component**);
- a playground component with no showcase page (**orphan component**);
- a showcase section with no playground variation of the same name (**missing variation**);
- a playground variation that is not a showcase section and is not marked `extra: true` (**unmarked stale variation**,
  so a section renamed or removed in the showcase cannot leave a stale copy behind);
- a different name or category for a component (**name or category mismatch**);
- a sample page in `sample-pages.ts` with no entry in `playground/templates.ts`, a template with no sample page, or a
  different name, subtitle, `fill` flag or order. The icon and the `Page` are not compared;
- a file under `src/client/pages/samples/` with no `mirrors.json` entry (**uncopied sample file**).

**Mirrored-file check.** The same run (`pnpm check:playground`, and so `pnpm test`) compares each verbatim helper copy
with its showcase source, byte for byte, and lists the files that are copies without an entry. It reads
`playground/mirrors.json` and lists `playground/components/*/**`, the capitalised files at the top of
`playground/components/`, and `playground/pages/**`. It catches:

- a copy whose text differs from its source (**differs**), so an edit to a shared showcase helper, such as the Typeahead,
  cannot leave the playground copy behind. The message names both paths;
- a source that does not exist (**source missing**): it was moved or deleted, so `mirrors.json` and the copy must be updated;
- a copy that does not exist (**copy missing**);
- a file in one of those places that no `mirrors.json` entry names as its copy (**unregistered copy**).

The unit tests of these comparisons (`compareMirrors` and `unregisteredCopies` in `scripts/playground-inventory.mjs`) are in
`scripts/test-check-playground.mjs`. A passing run prints the number of mirrored files, for example
`check-playground passed (70 components, 300 variations, 30 mirrored files, templates: 2)`.

A variation the showcase does not have on purpose (an edge case added for the playground) is marked in its registry
entry with `extra: true`. Nothing else may differ. The check exits 1 and prints one line per problem; the fix is always
in `playground/`, never in the check. `pnpm test` runs the unit tests of the comparison
(`scripts/test-check-playground.mjs`) and then the check itself (`scripts/check-playground.mjs`).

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
| `data-playground-template="<slug>"` | `TemplateView`, on its root | one template's page |
| `data-playground-not-found` | `NotFound` | the not-found message |
| `data-playground-component-heading` | `ComponentView`, on the component's `h1` | the component name |
| `data-playground-menu-toggle` | `App`, on the navbar's Menu button | opens the phone drawer |

**Type check.** `pnpm typecheck` also checks `playground/` and `playground/e2e/`.

**CI.** The `playground` job in `.github/workflows/ci.yml` (named "Playground") runs on every pull request and on every
push to `main`. It installs with `pnpm install --frozen-lockfile`, runs `pnpm playground:build`, installs Chromium with
`pnpm exec playwright install --with-deps chromium`, and runs `pnpm e2e:playground`. CI sets `CI`, so the suite starts
`pnpm playground:preview` and tests the built copy. Any playground failure fails the job: a build error or a failed
browser test. The `build` job runs `pnpm typecheck` (which includes the playground type check) and `pnpm test` (which
includes the sync check), so a playground type error or a stale playground fails that job. No instance credentials are
used.


## 7. Troubleshooting

**The port is in use.** Vite exits with an error that the port is taken, because the port is strict. Another checkout
or worktree may hold it. Find the holder with `ss -ltnp | grep :5173`, then pick another port for this run:

```sh
PLAYGROUND_PORT=5174 pnpm playground
PLAYGROUND_PORT=5174 pnpm e2e:playground    # the suite reads the same variable
```

Each git worktree that runs a playground at the same time needs its own port.

**A class renders unstyled.** The playground CSS is generated from the text of `playground/**/*.{ts,tsx}` and
`playground/index.html`. A class is missing from it when:

- the class is built from a template string or concatenation (`` `btn-${color}` ``), so the full name never appears in
  the source. Write each full class name in the source instead, as the existing files do;
- the file that uses the class is outside those globs (for example a `.css` file or a file in another folder). Move
  the markup into `playground/` or add a `@source` line for the file to `playground/styles/playground.css`.

After a change, the dev server regenerates the CSS by itself. A built copy needs `pnpm playground:build` again.

**A demo shows a load error.** The message "Could not load images." means the `db_image` request failed. In the
playground the request is answered by `playground/mock-api.mjs`, so check the response in the browser's network panel:

- a 404 means the page calls a path that no handler serves. The path is an instance API the copied demo calls: add a
  handler to `playground/mock-api.mjs`, as section 5 says;
- a 200 with rows the demo does not show, or a list that stops early, means the query shape is one the mock does not
  parse. Check `nameFilter` and `queryImages` in `playground/mock-api.mjs`, and `scripts/test-playground-mock.mjs`.

Check the same request with curl against a running `pnpm playground`:

```sh
curl -si 'http://localhost:5173/api/now/table/db_image?sysparm_query=nameLIKEchart%5EORDERBYname%5EORDERBYsys_id&sysparm_fields=sys_id,name&sysparm_limit=5&sysparm_offset=0'
```

**Sync-check failures.** `pnpm check:playground` prints one line per problem and exits 1. Each message names the
component and what to change. The fix is always in `playground/`:

| Message | Meaning | Fix |
|---|---|---|
| `in the showcase ("…") but missing from the playground` | a showcase page has no playground component of that slug | add `playground/components/<slug>.tsx` and its category entry |
| `in the playground but has no showcase page` | a playground component has no showcase entry | the showcase page was removed: delete the playground file and its entry |
| `name is "…" in the playground but "…" in the showcase` | the component name differs | copy the showcase name |
| `category is "…" in the playground but "…" in the showcase` | the component is in another category file | move the entry to the showcase's category file |
| `showcase section "…" has no playground variation` | a `DemoSection` has no variation | add the variation, in page order, with the section title as `name`. For an `About the …` section, the showcase title does not match the component's name: correct the title |
| `variation "…" is not a showcase section and is not marked extra: true (…)` | a variation name no longer matches a section | rename it to the section title, remove it, or mark it `extra: true` if it is an edge case added for the playground |
| `template "…": …` | `playground/templates.ts` and the showcase's `sample-pages.ts` differ | add, remove or correct the entry in `templates.ts` (section 4, "Templates") |
| `"…" differs from its source "…": copy the source over the copy verbatim` | a verbatim helper copy no longer matches its showcase source | copy the source file over the copy (`cp <source> <copy>`), in the same commit as the source change |
| `mirror source "…" is missing (…moved or deleted…)` | a `mirrors.json` entry names a source that is gone | the showcase file moved or was deleted: point the entry's `source` at the new path, or remove the entry and the copy |
| `mirror copy "…" is missing: copy "…" over it verbatim, …` | a `mirrors.json` entry names a copy that is not on disk | restore the copy from its source, or remove the entry |
| `"…" is part of a sample page but has no copy …` | a file was added to a showcase sample page | copy it to the same path under `playground/` and add its `mirrors.json` entry |
| `"…" is in a folder of verbatim copies but has no entry in playground/mirrors.json` | a helper copy or a file under `playground/pages/` is not registered | copy its showcase source over it verbatim and add a `{ "copy", "source" }` entry |

The mirrored-file messages name a copy and a source, not a component. Their fix is the copy of the showcase file (or the
entry in `playground/mirrors.json`), never the check.

A different kind of failure is an exception from the check itself, `parsed N of M DemoSection titles` or
`parsed N of M entries`. The check reads the showcase source as text and stops when it cannot read every entry. The
showcase must then keep each `title="..."` a plain string literal, and each entry in the `{ slug, name, category,
icon, Page }` shape. Change the showcase source to that shape, then copy the change to the playground. Never change the
check to skip the entry.

**Chromium is missing locally.** `pnpm e2e:playground` fails at launch with a message that the browser executable does
not exist. Either install Playwright's Chromium:

```sh
pnpm exec playwright install chromium
```

or point the suite at a Chromium that is already installed:

```sh
E2E_CHROMIUM_PATH=/path/to/chromium pnpm e2e:playground
```

CI installs Chromium with `pnpm exec playwright install --with-deps chromium`.
