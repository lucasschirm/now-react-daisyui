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
export async function buildTailwindCss({ rootDir, path, logger }) {
    const outputPath = path.join(rootDir, OUTPUT_CSS)
    rmSync(outputPath, { force: true })

    await runTailwind(rootDir, path, ['--minify'])

    const bytes = statSync(outputPath).size
    logger.info(`Generated Tailwind CSS: ${OUTPUT_CSS} (${bytes} bytes)`)
}

/**
 * Starts the Tailwind CLI in watch mode. Used by the dev hook.
 *
 * It rebuilds OUTPUT_CSS whenever a scanned file changes. The caller owns the returned
 * process and must kill it when dev stops, so no tailwindcss process is left behind.
 */
export function watchTailwindCss({ rootDir, path, logger }) {
    // stdio: stdin is a pipe that the parent keeps open, and stdout/stderr are inherited so the
    // watcher's output goes straight to the dev terminal (piping them without a reader could
    // fill the buffer and block the watcher).
    // stdin must not be a stream that ends. Observed: when stdin is at EOF (for example, dev started
    // with `< /dev/null`), the Tailwind CLI exits with code 0 after its first build and stops watching.
    const child = spawnTailwind(rootDir, path, ['--watch'], ['pipe', 'inherit', 'inherit'])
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
function runTailwind(rootDir, path, extraArgs) {
    return new Promise((resolve, reject) => {
        const child = spawnTailwind(rootDir, path, extraArgs)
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
function spawnTailwind(rootDir, path, extraArgs, stdio = ['ignore', 'pipe', 'pipe']) {
    const binary = path.join(rootDir, 'node_modules', '.bin', 'tailwindcss')
    return spawn(binary, ['-i', ENTRY_CSS, '-o', OUTPUT_CSS, ...extraArgs], {
        cwd: rootDir,
        stdio,
    })
}
