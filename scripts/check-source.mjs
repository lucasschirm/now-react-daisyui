#!/usr/bin/env node
/**
 * check-source - fails when client source uses a construct that breaks on ServiceNow pages.
 *
 * It scans src/client/**\/*.{ts,tsx} and exits non-zero, printing file:line for each hit:
 *   1. `Array.from(`. Prototype.js 1.7.3 (loaded on ServiceNow pages) replaces Array.from, and its
 *      version ignores the map function: Array.from({ length: 3 }, fn) returns [null, null, null].
 *      Use [...Array(n).keys()].map(...) for ranges, or spread an iterable such as a FileList: [...files].
 *   2. `for (... in ...)` loops. Prototype.js adds enumerable methods to Array.prototype (first, last,
 *      each, ...), so for...in over an array also visits those. Use for...of or a method such as map.
 *   3. The theme list. The allowlist of themes is written in places that cannot import each other:
 *      src/client/themes.ts (the client), the Jelly block in src/client/index.html (the server render), the REST
 *      API in src/fluent/rest/theme-preference.now.ts (the saved preference) and playground/theme.tsx (the local
 *      playground, which imports nothing from src/client). They must hold the same names.
 *
 * It is plain Node with no dependencies. Run it with `node scripts/check-source.mjs` (pnpm test runs it).
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientDir = path.join(rootDir, 'src', 'client')

const RULES = [
    {
        name: 'Array.from',
        pattern: /\bArray\.from\s*\(/g,
        reason:
            'Prototype.js (loaded on ServiceNow pages) replaces Array.from and ignores its map function. Use [...Array(n).keys()].map(...) or spread an iterable, e.g. [...files].',
    },
    {
        name: 'for...in loop',
        pattern: /\bfor\s*\([^;()]*\bin\b[^;]*\)/g,
        reason:
            'Prototype.js adds enumerable methods to Array.prototype, so for...in over an array visits them. Use for...of or a method such as map.',
    },
]

// All .ts and .tsx files under a folder, recursively.
function findSourceFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return findSourceFiles(full)
        return /\.tsx?$/.test(entry.name) ? [full] : []
    })
}

// 1-based line number of a character offset in the text.
const lineOf = (text, offset) => text.slice(0, offset).split('\n').length

const problems = []
for (const file of findSourceFiles(clientDir)) {
    const text = readFileSync(file, 'utf8')
    for (const rule of RULES) {
        for (const match of text.matchAll(rule.pattern)) {
            const where = `${path.relative(rootDir, file)}:${lineOf(text, match.index)}`
            problems.push(`${where}: ${rule.name} is not allowed. ${rule.reason}`)
        }
    }
}

// Check 3: every quoted list of theme names must equal the one in themes.ts. The lists are found as
// ['light', 'dark', ...] array literals that contain 'light'.
const THEME_SOURCES = ['src/fluent/rest/theme-preference.now.ts', 'src/client/index.html', 'playground/theme.tsx']
const themeLists = (text) =>
    [...text.matchAll(/\[((?:\s*'[a-z-]+'\s*,?)+)\]/g)]
        .map((match) => [...match[1].matchAll(/'([a-z-]+)'/g)].map((name) => name[1]))
        .filter((names) => names.includes('light'))
const clientThemesFile = path.join(clientDir, 'themes.ts')
const [clientThemes] = themeLists(readFileSync(clientThemesFile, 'utf8'))
if (clientThemes === undefined) {
    problems.push('src/client/themes.ts: the themes array was not found.')
} else {
    for (const relative of THEME_SOURCES) {
        const lists = themeLists(readFileSync(path.join(rootDir, relative), 'utf8'))
        if (lists.length === 0) problems.push(`${relative}: no theme list found; it must list ${clientThemes.join(', ')}.`)
        for (const names of lists) {
            if (names.join(',') !== clientThemes.join(',')) {
                problems.push(
                    `${relative}: theme list [${names.join(', ')}] differs from src/client/themes.ts [${clientThemes.join(', ')}]. ` +
                        'Keep the three lists the same (docs/page-loading.md).'
                )
            }
        }
    }
}

if (problems.length > 0) {
    console.error(`check-source failed with ${problems.length} problem(s):`)
    for (const problem of problems) console.error(`  ${problem}`)
    process.exit(1)
}

console.log('check-source passed (no Array.from or for...in in src/client; the theme lists match)')
