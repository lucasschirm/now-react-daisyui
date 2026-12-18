/**
 * Tailwind CSS + daisyUI helpers for the ServiceNow SDK build.
 *
 * Why this file exists:
 * - The SDK's Rollup preset has no PostCSS step, so Tailwind runs as a separate CLI process.
 *   now.prebuild.mjs runs it before the Rollup build, and now.dev.mjs runs it in watch mode.
 * - The output is written to src/client/generated/tailwind.css. main.tsx imports that file,
 *   so Rollup bundles the CSS into the app (extracted or inlined, depending on its size).
 *
 * Everything here is plain Node, so it can be copied into another app's hooks unchanged.
 */
import { spawn } from 'node:child_process'
import { rmSync, statSync } from 'node:fs'
import { transform } from 'lightningcss'

// Paths are relative to rootDir (the app folder that holds now.config.json).
const ENTRY_CSS = 'src/client/styles/app.css'
const OUTPUT_CSS = 'src/client/generated/tailwind.css'

/**
 * Builds the Tailwind CSS once, minified. Used by the prebuild.
 *
 * The old output is deleted first, so a failed run cannot leave a stale file behind.
 * Rejects if the Tailwind CLI exits non-zero (for example, a bad @import in app.css).
 */
export async function buildTailwindCss({ rootDir, path, logger, entry = ENTRY_CSS, output = OUTPUT_CSS }) {
    const outputPath = path.join(rootDir, output)
    rmSync(outputPath, { force: true })

    await runTailwind(rootDir, path, ['--minify'], { entry, output })

    const bytes = statSync(outputPath).size
    logger.info(`Generated Tailwind CSS: ${output} (${bytes} bytes)`)
}

/**
 * Starts the Tailwind CLI in watch mode. Used by the dev hook.
 *
 * It rebuilds OUTPUT_CSS whenever a scanned file changes. The caller owns the returned
 * process and must kill it when dev stops, so no tailwindcss process is left behind.
 */
export function watchTailwindCss({ rootDir, path, logger, entry = ENTRY_CSS, output = OUTPUT_CSS }) {
    // stdio: stdin is a pipe that the parent keeps open, and stdout/stderr are inherited so the
    // watcher's output goes straight to the dev terminal (piping them without a reader could
    // fill the buffer and block the watcher).
    // stdin must not be a stream that ends. Observed: when stdin is at EOF (for example, dev started
    // with `< /dev/null`), the Tailwind CLI exits with code 0 after its first build and stops watching.
    const child = spawnTailwind(rootDir, path, ['--watch'], {
        entry,
        output,
        stdio: ['pipe', 'inherit', 'inherit'],
    })
    child.on('exit', (code, signal) => {
        // Not a problem when the dev hook stopped the watcher (child.killed is true), or when a
        // terminal signal stopped it (Ctrl+C reaches the whole process group, signal is set).
        // Anything else means the watcher exited on its own, and CSS will stop updating.
        if (child.killed || signal !== null) return
        logger.warn(
            `Tailwind watcher exited unexpectedly (exit code ${code}). CSS will no longer update until you restart pnpm dev.`
        )
    })
    return child
}

/**
 * Rewrites math inside a var() fallback into calc(), so the Sass plain-CSS parser accepts it.
 *
 * Why it is needed: the SDK's Sass step parses CSS in plain-CSS mode, which rejects operators
 * outside calc(). daisyUI's file-input rule has `var(--join-ss,var(--radius-field) - var(--border))`,
 * and Sass fails with "Operators aren't allowed in plain CSS".
 *
 * The rewrite is equivalent CSS. var() is substituted as text, so the fallback is evaluated
 * exactly as if it were written inside calc(). calc() may also be nested inside var(), so the
 * wrapped value is still valid where the original was.
 *
 * Only a top-level binary operator triggers the wrap: " + ", " - ", " * " or " / " with whitespace on
 * both sides, at paren depth 0 inside the fallback. A unary minus (`-1px`) is not an operator.
 * A fallback that is already one calc(...) has its operator inside parens, so it is left alone.
 * Nested var() calls inside a fallback are handled by recursion.
 *
 * The scanner tracks parentheses only. It does not parse CSS strings, so a "(" inside a quoted
 * string would confuse it. Tailwind and daisyUI output does not contain one in a var() fallback.
 */
export function wrapOperatorFallbacks(css) {
    let out = ''
    let index = 0
    while (index < css.length) {
        const start = css.indexOf('var(', index)
        if (start === -1) break
        // Skip a longer name that ends in "var(", such as "myvar(".
        if (start > 0 && /[\w-]/.test(css[start - 1])) {
            out += css.slice(index, start + 4)
            index = start + 4
            continue
        }
        const close = findClosingParen(css, start + 3)
        if (close === -1) break
        out += css.slice(index, start) + wrapVarArguments(css.slice(start + 4, close))
        index = close + 1
    }
    return out + css.slice(index)
}

// Rebuilds one var(...) call from its argument text (everything between its parentheses).
function wrapVarArguments(args) {
    const comma = findTopLevelComma(args)
    if (comma === -1) return `var(${args})`
    const name = args.slice(0, comma)
    return `var(${name},${wrapFallback(args.slice(comma + 1))})`
}

// Wraps a fallback in calc() when it has a top-level operator. Leading and trailing whitespace is kept outside calc().
function wrapFallback(fallback) {
    const inner = wrapOperatorFallbacks(fallback)
    if (!hasTopLevelOperator(inner)) return inner
    const body = inner.trim()
    const lead = inner.slice(0, inner.indexOf(body))
    const trail = inner.slice(lead.length + body.length)
    return `${lead}calc(${body})${trail}`
}

// True when a binary operator (whitespace on both sides) appears at paren depth 0.
function hasTopLevelOperator(text) {
    let depth = 0
    for (let i = 0; i < text.length; i++) {
        const char = text[i]
        if (char === '(') depth++
        else if (char === ')') depth--
        else if (
            depth === 0 &&
            /\s/.test(char) &&
            i + 2 < text.length &&
            '+-*/'.includes(text[i + 1]) &&
            /\s/.test(text[i + 2])
        ) {
            return true
        }
    }
    return false
}

// Index of the first comma at paren depth 0, or -1.
function findTopLevelComma(text) {
    let depth = 0
    for (let i = 0; i < text.length; i++) {
        if (text[i] === '(') depth++
        else if (text[i] === ')') depth--
        else if (text[i] === ',' && depth === 0) return i
    }
    return -1
}

// Index of the ')' that closes the '(' at openIndex, or -1 when it is never closed.
function findClosingParen(text, openIndex) {
    let depth = 0
    for (let i = openIndex; i < text.length; i++) {
        if (text[i] === '(') depth++
        else if (text[i] === ')' && --depth === 0) return i
    }
    return -1
}

/**
 * Rewrites a :hover or :active that starts a compound selector to :where(*):hover (or :where(*):active).
 *
 * Why it is needed: ServiceNow UI pages have no doctype, so they render in quirks mode. In quirks mode,
 * the "hover/active quirk" makes :hover and :active match only links when the compound selector has no
 * type, class, id, attribute or other pseudo-class (https://quirks.spec.whatwg.org/#the-active-and-hover-quirk).
 * So `.hover-gallery > *:hover` and `.hover-gallery:has(:hover)` never match a hovered div. daisyUI's
 * Hover Gallery depends on both, and it stopped reacting to the mouse.
 * `:where(*)` makes the compound start with a universal selector, which turns the quirk off.
 *
 * A :hover or :active starts a compound when the character before it (ignoring an optional `*`, which is
 * removed) is the start of the string, whitespace, or one of > + ~ , ( { } ;. Other occurrences are left
 * alone: `.btn:hover` and `&:hover` already have a type, class or & in front of them, `@media (hover:hover)`
 * has a word before the colon, and `::` pseudo-elements are never touched.
 *
 * The rewrite does not change the cascade. :where() has zero specificity, and `*` has zero specificity
 * too, so the rule's specificity stays the same. Browsers outside quirks mode treat the result the same way.
 */
export function fixQuirksModeHover(css) {
    // Lookbehind: the start of the string, or one of the characters that can end the previous selector part.
    // The optional `*` is consumed by the match, so it is replaced with `:where(*)` instead of kept.
    // Lookahead: `:hover` or `:active` as a whole word (not `:hovered`, not `::hover`).
    return css.replace(/(?<=^|[\s>+~,({};])\*?(?=:(?:hover|active)(?![\w-]))/g, ':where(*)')
}

/**
 * A Rollup plugin that rewrites the generated Tailwind CSS for the SDK build. It runs two rewrites:
 *   1. wrapOperatorFallbacks: `var()` fallbacks with math are wrapped in calc(). The SDK's Sass step parses
 *      CSS in plain-CSS mode and rejects operators outside calc() (daisyUI's file-input rule triggers it).
 *   2. fixQuirksModeHover: `:hover` and `:active` that start a compound selector become `:where(*):hover`.
 *      ServiceNow pages render in quirks mode, where the hover quirk stops daisyUI's hover effects from
 *      matching non-link elements.
 *
 * It must come BEFORE servicenowFrontEndPlugins(...) in the plugins list. Rollup runs transform
 * hooks in plugin order, and the preset's Sass step is a transform. If this plugin ran later,
 * Sass would already have rejected the file.
 *
 * It only touches the generated Tailwind file, so other CSS is not changed.
 */
export function cssCompatPlugin() {
    return {
        name: 'css-compat',
        transform(code, id) {
            if (!id.replace(/\\/g, '/').endsWith('generated/tailwind.css')) return null
            return { code: fixQuirksModeHover(wrapOperatorFallbacks(code)), map: null }
        },
    }
}

/**
 * A Rollup plugin that minifies every CSS asset in the bundle with lightningcss.
 *
 * It must run after servicenowFrontEndPlugins(...). The SDK's Sass step re-expands CSS
 * into readable form, so minification has to happen after that step.
 */
export function minifyCssPlugin() {
    return {
        name: 'minify-css',
        generateBundle(_options, bundle) {
            for (const asset of Object.values(bundle)) {
                if (asset.type !== 'asset' || !asset.fileName.endsWith('.css')) continue
                const result = transform({
                    filename: asset.fileName,
                    code: Buffer.from(asset.source),
                    minify: true,
                })
                asset.source = result.code
            }
        },
    }
}

// Runs the Tailwind CLI to completion. Resolves on exit code 0, rejects with the CLI output otherwise.
function runTailwind(rootDir, path, extraArgs, options) {
    return new Promise((resolve, reject) => {
        const child = spawnTailwind(rootDir, path, extraArgs, options)
        let output = ''
        child.stdout.on('data', (data) => (output += data))
        child.stderr.on('data', (data) => (output += data))
        child.on('error', reject)
        child.on('close', (code) => {
            if (code === 0) resolve()
            else reject(new Error(`Tailwind CLI exited with code ${code}:\n${output}`))
        })
    })
}

// Spawns the local Tailwind CLI binary directly (no shell), with rootDir as the working folder.
// entry and output are relative to rootDir; the defaults are the app's CSS.
function spawnTailwind(
    rootDir,
    path,
    extraArgs,
    { entry = ENTRY_CSS, output = OUTPUT_CSS, stdio = ['ignore', 'pipe', 'pipe'] } = {}
) {
    const binary = path.join(rootDir, 'node_modules', '.bin', 'tailwindcss')
    return spawn(binary, ['-i', entry, '-o', output, ...extraArgs], {
        cwd: rootDir,
        stdio,
    })
}
