#!/usr/bin/env node
/**
 * check-playground - fails when the playground's components, variations or templates drift from the showcase.
 *
 * The showcase side is read as text: each src/client/categories/*.ts file (except sample-pages.ts) gives the slug, name
 * and category of every entry, and the page each entry imports gives its <DemoSection title="..."> titles in order.
 * sample-pages.ts gives the slug, name and subtitle of every sample page, which the playground lists as its templates.
 * The playground side is the registry and the template list themselves, loaded with Vite's SSR loader, so the check sees the same objects the
 * browser would. The comparison is in playground-inventory.mjs.
 *
 * It exits non-zero and lists every problem. Fix the playground, never the check. Run it with
 * `pnpm check:playground`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'
import { compareInventories, compareMirrors, compareTemplates, uncopiedSampleFiles, unregisteredCopies } from './playground-inventory.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const showcaseCategoriesDir = path.join(rootDir, 'src', 'client', 'categories')
const showcasePagesDir = path.join(rootDir, 'src', 'client', 'pages', 'components')
const samplePagesDir = path.join(rootDir, 'src', 'client', 'pages', 'samples')
const playgroundDir = path.join(rootDir, 'playground')

// Lines that start with // are commented out (the template line in each category file), so they are not entries.
function codeLines(text) {
    return text
        .split('\n')
        .filter((line) => !line.trimStart().startsWith('//'))
        .join('\n')
}

// The DemoSection titles of one showcase page, in page order. A title the regex cannot read (title={...}) would be
// skipped silently, so the number of <DemoSection openings must match the number of titles parsed.
function sectionTitles(pageFile) {
    const text = readFileSync(path.join(showcasePagesDir, `${pageFile}.tsx`), 'utf8')
    const titles = [...text.matchAll(/<DemoSection\s+title="([^"]+)"/g)].map((match) => match[1])
    const openings = text.split('<DemoSection').length - 1
    if (titles.length !== openings) {
        throw new Error(
            `${pageFile}.tsx: parsed ${titles.length} of ${openings} DemoSection titles; titles must be plain string literals (title="...") and come first in each DemoSection`,
        )
    }
    return titles
}

// One inventory entry per component in a showcase category file. An entry the regex cannot read (a different key
// order, for example) would be skipped silently, so the number of `slug: '` entries must match the number parsed.
function showcaseEntries(fileName, text) {
    const code = codeLines(text)
    const pageFileByIdentifier = new Map(
        [...code.matchAll(/^import (\w+) from '\.\.\/pages\/components\/(\w+)'/gm)].map((match) => [match[1], match[2]]),
    )
    const matches = [...code.matchAll(/slug: '([^']+)',\s*name: '([^']+)',\s*category: '([^']+)',[^}]*?Page: (\w+)/g)]
    const entryCount = code.split("slug: '").length - 1
    if (matches.length !== entryCount) {
        throw new Error(
            `${fileName}: parsed ${matches.length} of ${entryCount} entries; keep each entry as { slug, name, category, icon, Page }`,
        )
    }
    return matches.map((match) => {
        const [, slug, name, category, pageIdentifier] = match
        const pageFile = pageFileByIdentifier.get(pageIdentifier)
        if (!pageFile) {
            throw new Error(`component "${slug}": ${pageIdentifier} is not imported from ../pages/components`)
        }
        return {
            slug,
            name,
            category,
            variations: sectionTitles(pageFile).map((title) => ({ name: title })),
        }
    })
}

function readShowcaseInventory() {
    return readdirSync(showcaseCategoriesDir)
        .filter((file) => file.endsWith('.ts') && file !== 'sample-pages.ts')
        .flatMap((file) => showcaseEntries(file, readFileSync(path.join(showcaseCategoriesDir, file), 'utf8')))
}

// The slug, name, subtitle (optional) and fill flag (missing means false) of each sample page. As in showcaseEntries, an
// entry the regex cannot read is an error.
function readSamplePages() {
    const code = codeLines(readFileSync(path.join(showcaseCategoriesDir, 'sample-pages.ts'), 'utf8'))
    const entries = [...code.matchAll(/slug: '([^']+)',\s*name: '([^']+)',([^}]*)/g)].map(([, slug, name, rest]) => ({
        slug,
        name,
        hasSubtitle: /\bsubtitle:/.test(rest),
        subtitle: rest.match(/\bsubtitle: '([^']+)'/)?.[1],
        hasFill: /\bfill:/.test(rest),
        fillValue: rest.match(/\bfill: (true|false)\b/)?.[1],
    }))
    const entryCount = code.match(/\bslug:/g)?.length ?? 0
    if (
        entries.length !== entryCount ||
        entries.some((entry) => (entry.hasSubtitle && entry.subtitle === undefined) || (entry.hasFill && entry.fillValue === undefined))
    ) {
        throw new Error(
            `sample-pages.ts: parsed ${entries.length} of ${entryCount} entries; keep each entry as { slug, name, category, icon, subtitle, fill, Page }, with single-quoted strings and fill: true or fill: false`,
        )
    }
    return entries.map(({ slug, name, subtitle, fillValue }) => ({ slug, name, subtitle, fill: fillValue === 'true' }))
}

// Loads the registry and the templates through Vite's SSR loader. No watcher and no HMR, so the process exits once the server is closed.
async function readPlaygroundInventory() {
    const server = await createServer({
        configFile: false,
        root: playgroundDir,
        plugins: [react()],
        server: { middlewareMode: true, hmr: false, watch: null },
        appType: 'custom',
        logLevel: 'error',
    })
    try {
        const { components } = await server.ssrLoadModule('/registry.ts')
        const { templates } = await server.ssrLoadModule('/templates.ts')
        const inventory = components.map((component) => ({
            slug: component.slug,
            name: component.name,
            category: component.category,
            variations: component.variations.map((variation) => ({
                name: variation.name,
                extra: variation.extra === true,
            })),
        }))
        return {
            components: inventory,
            templates: templates.map(({ slug, name, subtitle, fill }) => ({ slug, name, subtitle, fill: fill === true })),
        }
    } finally {
        await server.close()
    }
}

// The mirrored copies: playground/mirrors.json, each a verbatim copy of a showcase helper file. Returns the entries and
// the problems of the comparison. A copy or source that does not exist is read as null, which compareMirrors reports.
const mirrorsFile = path.join(playgroundDir, 'mirrors.json')
function readMirrors() {
    const entries = JSON.parse(readFileSync(mirrorsFile, 'utf8'))
    return entries.map(({ copy, source }) => ({
        copy,
        source,
        copyText: readText(copy),
        sourceText: readText(source),
    }))
}

function readText(repoPath) {
    const file = path.join(rootDir, repoPath)
    return existsSync(file) && statSync(file).isFile() ? readFileSync(file, 'utf8') : null
}

// Every file under a folder, as repo-relative paths.
function helperFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return helperFiles(full)
        return entry.isFile() ? [path.relative(rootDir, full).split(path.sep).join('/')] : []
    })
}

// Every playground file that must be a verbatim copy. At the top of components/, a file named by slug (button.tsx) is a
// component and a capitalised one (DemoSection.tsx) is a copy.
function readHelperFiles() {
    const componentFile = /^playground\/components\/[a-z0-9-]+\.tsx$/
    return [
        ...helperFiles(path.join(playgroundDir, 'components')).filter((file) => !componentFile.test(file)),
        ...helperFiles(path.join(playgroundDir, 'pages')),
    ]
}

async function main() {
    const showcase = readShowcaseInventory()
    const samplePages = readSamplePages()
    const playground = await readPlaygroundInventory()
    const mirrors = readMirrors()
    const problems = [
        ...compareInventories(showcase, playground.components),
        ...compareTemplates(samplePages, playground.templates),
        ...compareMirrors(mirrors),
        ...uncopiedSampleFiles(helperFiles(samplePagesDir), mirrors),
        ...unregisteredCopies(readHelperFiles(), mirrors),
    ]

    if (problems.length > 0) {
        console.error(`check-playground failed with ${problems.length} problem(s):`)
        for (const problem of problems) console.error(`  ${problem}`)
        console.error('Update playground/ to match the showcase (docs/playground.md). Never edit this check to make it pass.')
        process.exitCode = 1
        return
    }

    const variationCount = showcase.reduce((total, component) => total + component.variations.length, 0)
    console.log(
        `check-playground passed (${showcase.length} components, ${variationCount} variations, ${mirrors.length} mirrored files, templates: ${samplePages.length})`,
    )
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})
