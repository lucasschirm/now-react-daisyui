/**
 * Vite config for the local component playground (pnpm playground). It is separate from the ServiceNow build:
 * nothing here is read by now-sdk build, and nothing in playground/ is shipped to an instance.
 *
 * Tailwind runs through the same CLI helpers as the app (now.tailwind.mjs), with the playground's own entry
 * (playground/styles/playground.css), which imports the app's CSS and scans playground/. The compat rewrites
 * (cssCompatPlugin) run inside Vite, so the playground CSS matches the instance CSS.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { buildTailwindCss, cssCompatPlugin, watchTailwindCss } from '../now.tailwind.mjs'
import { mockApiPlugin } from './mock-api.mjs'

const playgroundDir = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(playgroundDir, '..')
const TAILWIND_OPTIONS = {
    rootDir,
    path,
    logger: console,
    entry: 'playground/styles/playground.css',
    output: 'playground/generated/tailwind.css',
}

/**
 * Generates the playground CSS on start and, in dev, keeps it current with the Tailwind watcher.
 * The build runs once per Vite process, and the watcher starts only after that build has finished,
 * so the watcher never races the build for the output file.
 */
function playgroundTailwind() {
    let generated = null
    let watcher = null
    let stopped = false

    const generate = () => {
        generated ??= buildTailwindCss(TAILWIND_OPTIONS)
        return generated
    }
    const stopWatcher = () => {
        stopped = true
        if (watcher && watcher.exitCode === null && watcher.signalCode === null) watcher.kill()
    }
    // Ctrl+C and SIGTERM must stop the watcher too. Node does not run 'exit' handlers for a signal's
    // default action, so each stop signal exits explicitly with the conventional 128 + signal number.
    const STOP_SIGNAL_EXIT_CODES = { SIGINT: 130, SIGTERM: 143 }
    process.on('exit', stopWatcher)
    for (const [signal, exitCode] of Object.entries(STOP_SIGNAL_EXIT_CODES)) {
        process.on(signal, () => {
            stopWatcher()
            process.exit(exitCode)
        })
    }

    return {
        name: 'playground-tailwind',
        async buildStart() {
            await generate()
        },
        configureServer(server) {
            // Build errors are reported by buildStart, so this chain only starts the watcher.
            generate().then(
                () => {
                    if (!stopped) watcher = watchTailwindCss(TAILWIND_OPTIONS)
                },
                () => {}
            )
            server.httpServer?.once('close', stopWatcher)
        },
    }
}

const port = Number(process.env.PLAYGROUND_PORT ?? 5173)

export default {
    root: playgroundDir,
    plugins: [{ ...cssCompatPlugin(), enforce: 'pre' }, react(), playgroundTailwind(), mockApiPlugin()],
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
    build: {
        outDir: path.join(playgroundDir, 'dist'),
        emptyOutDir: true,
    },
}
