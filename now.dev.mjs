import { servicenowFrontEndPlugins, watch } from '@servicenow/isomorphic-rollup'
import { buildTailwindCss, sassSafeCssPlugin, watchTailwindCss } from './now.tailwind.mjs'

export default async ({ rootDir, config, fs, path, logger, credential }) => {
    const clientDir = path.join(rootDir, config.clientDir)
    const staticContentDir = path.join(rootDir, config.staticContent.buildDir)
    fs.rmSync(staticContentDir, { recursive: true, force: true })

    // Generate the Tailwind CSS once so the first page load has styles,
    // then start the Tailwind CLI in watch mode to regenerate it on every class change.
    await buildTailwindCss({ rootDir, path, logger })
    const tailwindWatcher = watchTailwindCss({ rootDir, path, logger })
    // Stop the Tailwind watcher when dev stops, so no tailwindcss process is left running.
    const stopTailwind = () => {
        if (tailwindWatcher.exitCode === null && tailwindWatcher.signalCode === null) {
            tailwindWatcher.kill()
        }
    }
    process.on('exit', stopTailwind)
    // Node does not emit 'exit' when a signal's default handling ends the process, so each stop
    // signal gets its own handler. Ctrl+C (SIGINT) and an IDE or process manager (SIGTERM) are
    // both covered. The exit codes are the conventional 128 + signal number.
    const STOP_SIGNAL_EXIT_CODES = { SIGINT: 130, SIGTERM: 143 }
    for (const [signal, exitCode] of Object.entries(STOP_SIGNAL_EXIT_CODES)) {
        process.on(signal, () => {
            stopTailwind()
            process.exit(exitCode)
        })
    }

    const watcher = watch({
        fs,
        input: path.join(clientDir, '**', '*.html'),
        // The array form lets sassSafeCssPlugin() run first (see now.tailwind.mjs). Rollup accepts a
        // promise as an array item, and servicenowFrontEndPlugins(...) returns one.
        plugins: [
            sassSafeCssPlugin(),
            servicenowFrontEndPlugins({
                dev: true,
                scope: config.scope,
                rootDir: clientDir,
                watchPaths: [staticContentDir],
                credential,
            }),
        ],
        output: {
            dir: staticContentDir,
            sourcemap: true,
        },
    })

    return new Promise((resolve, reject) => {
        watcher.on('event', (event) => {
            if (event.error) {
                reject(event.error)
            } else if (event.result) {
                logger.info(`Finished watch build in ${event.duration}ms`)
                event.result.close()
            }
        })
    })
}
