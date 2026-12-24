#!/usr/bin/env node
/**
 * check:css - guards the Tailwind CSS + daisyUI build so review rules cannot regress silently.
 *
 * Run it after `pnpm build`. It exits non-zero and prints every failed check:
 *   1. The generated stylesheet exists (src/client/generated/tailwind.css).
 *   2. Purge: a class that only appears in scripts/fixtures/not-scanned.tsx (outside @source) is absent.
 *   3. Required classes: the daisyUI component classes used by the placeholder are present.
 *   4. Shipped CSS is minified: every .css file under dist/static is one short, unindented block.
 *   5. Themes: every theme in THEMES is emitted as a [data-theme=<name>] selector (daisyUI writes them unquoted).
 *   6. Preload: dist/static/index.html preloads the stylesheet with the exact URL that main.jsdbx requests, and the
 *      page record the deploy ships (dist/app/update/sys_ui_page_*.xml) carries the same link, with & written as $[AMP]
 *      by the Fluent step. See now.preload.mjs and docs/page-loading.md.
 *
 * This file exports nothing. It is a command-line check, run with `node scripts/check-css.mjs`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const generatedCssPath = path.join(rootDir, 'src', 'client', 'generated', 'tailwind.css')
const staticDir = path.join(rootDir, 'dist', 'static')
const updateDir = path.join(rootDir, 'dist', 'app', 'update')

// Check 2: this value is written only in scripts/fixtures/not-scanned.tsx. If it shows up in the
// generated CSS, Tailwind scanned a file it should not have (the @source glob is too wide).
const PURGE_SENTINEL = '123456'

// Check 3: every daisyUI component class used by the placeholder must be generated.
// One line per task, so the component-page tasks can each fill in their own line.
const REQUIRED_CLASSES = [
    // Shell (Tasks 3-4)
    ...['.btn', '.drawer', '.navbar', '.menu', '.drawer-toggle', '.menu-title', '.theme-controller', '.dropdown', '.card'],
    // Actions (Task 5)
    ...['.btn-primary', '.btn-outline', '.dropdown-content', '.fab', '.modal', '.modal-box', '.swap', '.swap-rotate'],
    // Data display, part 1 (Task 6)
    ...['.collapse-arrow', '.avatar', '.avatar-group', '.badge', '.card-body', '.carousel', '.carousel-item', '.chat', '.chat-bubble', '.countdown', '.diff', '.collapse-plus'],
    // Data display, part 2 (Task 7)
    ...['.aura', '.hover-3d', '.hover-gallery', '.kbd', '.list', '.list-row', '.stats', '.stat', '.status', '.table', '.table-zebra', '.text-rotate', '.timeline'],
    // Navigation (Task 8)
    ...['.breadcrumbs', '.dock', '.link', '.menu-horizontal', '.join', '.join-item', '.btn-active', '.steps', '.step-primary', '.tabs', '.tab', '.tab-active', '.megamenu'],
    // Feedback (Task 9)
    ...['.alert', '.alert-success', '.loading', '.loading-spinner', '.progress', '.radial-progress', '.skeleton', '.toast', '.tooltip'],
    // Data input (Task 10)
    ...['.checkbox', '.fieldset', '.file-input', '.filter', '.label', '.radio', '.range', '.rating', '.select', '.input', '.textarea', '.toggle', '.validator', '.otp', '.react-day-picker'],
    // Layout (Task 11)
    ...['.divider', '.footer', '.hero', '.hero-content', '.indicator', '.indicator-item', '.join-item', '.mask', '.mask-squircle', '.stack'],
    // Mockup (Task 12)
    ...['.mockup-browser', '.mockup-code', '.mockup-phone', '.mockup-window'],
    // Showcase shell (the Employee Slate rail and phone menu)
    // .tooltip-right stays: the daisyUI tooltip page still demos it. The rail tooltip (RailTooltip.tsx) uses no tooltip class.
    ...['.tooltip-right', '.tooltip-bottom', '.bg-es-surface', '.bg-es-divider', '.border-es-divider', '.bg-neutral', '.text-neutral-content', '.rounded-field'],
    // Theme controls (ThemeControls.tsx): the switch's toggle, and the theme menu's panel.
    ...['.toggle-sm', '.rounded-2xl', '.shadow-lg', '.bg-secondary'],
    // Neutral rail pill (the shell's item tokens and the hover variant).
    ...['.bg-es-item', '.text-es-item-content', '.hover\\:bg-es-item'],
    // Dashboard sample page
    ...['.drawer-end', '.drawer-side', '.drawer-overlay', '.progress-success', '.progress-primary', '.badge-lg', '.badge-primary', '.badge-soft', '.badge-neutral', '.badge-error', '.badge-warning', '.badge-info', '.status', '.status-info', '.status-warning', '.status-neutral', '.status-success', '.btn-circle', '.btn-ghost', '.btn-sm', '.card-title', '.link-primary', '.dropdown-open', '.dropdown-end', '.bg-primary\\/15', '.hover\\:bg-primary\\/20', '.progress-warning', '.progress-error', '.badge-outline', '.btn-secondary', '.text-secondary-content', '.rounded-l-box', '.bg-es-card', '.hover\\:bg-base-content\\/10', '.btn-xs', '.btn-square', '.menu-focus', '.loading-sm', '.wrap-anywhere', '.not-hover\\:bg-base-200'],
    // Data Table component (DataTable.tsx, TablePagination.tsx and the table sizes)
    ...['.table-pin-rows', '.table-pin-cols', '.table-xs', '.table-sm', '.table-md', '.table-lg', '.table-xl', '.btn-disabled'],
    // Data Table View sample page
    ...['.badge-sm'],
]

// Check 4: shipped CSS is minified, so it must be a short single block with no indented lines.
const MAX_MINIFIED_LINES = 5

// Check 5: the themes enabled in src/client/styles/app.css and listed in src/client/themes.ts. If one is missing from
// the generated CSS, its @plugin "daisyui/theme" block was dropped or renamed, and the switcher would pick nothing.
const THEMES = ['light', 'dark', 'sand', 'sand-dark']

const failures = []
const fail = (message) => failures.push(message)

// Recursively collect every .css file under a folder (dist/static can contain subfolders).
function findCssFiles(dir) {
    if (!existsSync(dir)) return []
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return findCssFiles(full)
        return entry.name.endsWith('.css') ? [full] : []
    })
}

// Check 1: the generated file exists. Checks 2 and 3 need its content, so they are skipped if it is missing.
const generatedExists = existsSync(generatedCssPath)
if (!generatedExists) {
    fail(
        `missing ${path.relative(rootDir, generatedCssPath)}; run \`pnpm build\` first (the Tailwind step writes this file).`
    )
} else {
    const css = readFileSync(generatedCssPath, 'utf8')

    // Check 2: purge.
    if (css.includes(PURGE_SENTINEL)) {
        fail(
            `purge failed: "${PURGE_SENTINEL}" appears in the generated CSS, so a file outside @source was scanned.`
        )
    }

    // Check 3: required classes. The character after the selector must not continue the class name,
    // so `.menu` does not match `.menu-title` and `.btn` does not match `.btn-primary`.
    for (const selector of REQUIRED_CLASSES) {
        const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const pattern = new RegExp(`${escaped}(?![A-Za-z0-9_-])`)
        if (!pattern.test(css)) {
            fail(`required class "${selector}" is missing from the generated CSS (was it purged or not used?).`)
        }
    }

    // Check 5: themes. The name is followed by "]", so "sand" does not match "[data-theme=sand-dark]".
    for (const theme of THEMES) {
        const escaped = theme.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&')
        const pattern = new RegExp(`\\[data-theme=["']?${escaped}["']?\\]`)
        if (!pattern.test(css)) {
            fail(
                `theme "${theme}" is missing from the generated CSS (no [data-theme=${theme}] selector). ` +
                    'Check that app.css declares it with @plugin "daisyui" or @plugin "daisyui/theme", and that THEMES here matches themes.ts.'
            )
        }
    }
}

// Check 4: minified output in dist/static.
const shippedCss = findCssFiles(staticDir)
if (shippedCss.length === 0) {
    fail('no extracted CSS in dist/static; did the build run, and is the CSS over 14 KB?')
}
for (const file of shippedCss) {
    const lines = readFileSync(file, 'utf8').split('\n')
    const indented = lines.filter((line) => /^\s/.test(line)).length
    const relative = path.relative(rootDir, file)
    if (indented > 0) {
        fail(`${relative} is not minified: ${indented} line(s) start with whitespace.`)
    }
    if (lines.length > MAX_MINIFIED_LINES) {
        fail(`${relative} is not minified: ${lines.length} lines (max ${MAX_MINIFIED_LINES}).`)
    }
}

// Check 6: the preload links in the built page and in the shipped page record.
const builtHtmlPath = path.join(staticDir, 'index.html')
const entryChunkPath = path.join(staticDir, 'main.jsdbx')
if (!existsSync(builtHtmlPath) || !existsSync(entryChunkPath)) {
    fail('dist/static/index.html or dist/static/main.jsdbx is missing; run `pnpm build` first.')
} else {
    const stylesheetUrl = /\/uxta\/[0-9a-f]+\.assetx\?path=generated\/tailwind\.css&v=[0-9a-z]+/.exec(
        readFileSync(entryChunkPath, 'utf8')
    )?.[0]
    const builtHtml = readFileSync(builtHtmlPath, 'utf8')
    if (!stylesheetUrl) {
        fail('dist/static/main.jsdbx has no /uxta/…generated/tailwind.css URL, so there is nothing to preload.')
    } else {
        const preload = `<link rel="preload" href="${stylesheetUrl}" as="style"/>`
        if (!builtHtml.includes(preload)) {
            fail(`dist/static/index.html does not preload the stylesheet main.jsdbx requests (${stylesheetUrl}). Is preloadAssetsPlugin() in now.prebuild.mjs?`)
        }
        const pageRecords = existsSync(updateDir) ? readdirSync(updateDir).filter((name) => /^sys_ui_page_.*\.xml$/.test(name)) : []
        const shippedHref = `href="${stylesheetUrl.replace('&', '$[AMP]')}"`
        const shipped = pageRecords.some((name) => readFileSync(path.join(updateDir, name), 'utf8').includes(shippedHref))
        if (!shipped) fail(`no dist/app/update/sys_ui_page_*.xml carries the stylesheet preload (${shippedHref}).`)
    }
    if (!/<link rel="modulepreload" href="\/uxasset\/externals\/[^"]+\/vendor-react-dom--[^"]+\.jsdbx"\/>/.test(builtHtml)) {
        fail('dist/static/index.html does not modulepreload the vendor-react-dom chunk.')
    }
}

if (failures.length > 0) {
    console.error('check:css FAILED')
    for (const message of failures) console.error(`  - ${message}`)
    process.exit(1)
}
console.log(`check:css passed (${shippedCss.length} shipped CSS file(s) checked, preload links present)`)
