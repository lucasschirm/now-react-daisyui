import { servicenowFrontEndPlugins, watch } from '@servicenow/isomorphic-rollup'
import { buildTailwindCss, watchTailwindCss } from './now.tailwind.mjs'

export default async ({ rootDir, config, fs, path, logger, credential }) => {
    const clientDir = path.join(rootDir, config.clientDir)
    const staticContentDir = path.join(rootDir, config.staticContent.buildDir)
    fs.rmSync(staticContentDir, { recursive: true, force: true })

    // Generate the Tailwind CSS once so the first page load has styles,
    // then start the Tailwind CLI in watch mode to regenerate it on every class change.
    await buildTailwindCss({ rootDir, path, logger })
    const tailwindWatcher = watchTailwindCss({ rootDir, path, logger })
    // Stop the Tailwind watcher when dev stops, so no tailwindcss process is left running.
    // Node does not emit 'exit' when the default SIGINT handling ends the process (Ctrl+C),
    // so SIGINT gets its own handler. Exit code 130 is the conventional code for Ctrl+C.
    const stopTailwind = () => {
        if (tailwindWatcher.exitCode === null && tailwindWatcher.signalCode === null) {
            tailwindWatcher.kill()
        }
    }
    process.on('exit', stopTailwind)
    process.on('SIGINT', () => {
        stopTailwind()
        process.exit(130)
    })

    const watcher = watch({
        fs,
        input: path.join(clientDir, '**', '*.html'),
        plugins: servicenowFrontEndPlugins({
            dev: true,
            scope: config.scope,
            rootDir: clientDir,
            watchPaths: [staticContentDir],
            credential,
        }),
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
