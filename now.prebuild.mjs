import { servicenowFrontEndPlugins, rollup, glob } from '@servicenow/isomorphic-rollup'
import { buildTailwindCss, minifyCssPlugin, cssCompatPlugin } from './now.tailwind.mjs'
import { preloadAssetsPlugin } from './now.preload.mjs'

/**
 * Prebuild script for building the client assets of the application before running the rest of the build.
 * Export an async function that accepts useful modules for building the application as arguments.
 * This function returns a Promise that resolves when the build is complete.
 * You can also export an array of functions if you want to run multiple prebuild steps.
 *
 * The steps run in order. Tailwind runs first, because main.tsx imports the CSS it generates,
 * and the Rollup build bundles that import.
 */
export default [buildTailwind, buildClient]

/**
 * Step 1: generate the Tailwind CSS + daisyUI stylesheet into src/client/generated/tailwind.css.
 * See now.tailwind.mjs and docs/tailwind-daisyui-integration.md.
 */
async function buildTailwind({ rootDir, path, logger }) {
    await buildTailwindCss({ rootDir, path, logger })
}

/**
 * Step 2: bundle the client (HTML entry points, React, and the generated CSS) with Rollup.
 */
async function buildClient({ rootDir, config, fs, path, logger, registerExplicitId }) {
    // This is where all the client source files are located
    const clientDir = path.join(rootDir, config.clientDir)
    // Check to make sure we have something to build before we start
    const htmlFilePattern = path.join(clientDir, '**', '*.html')
    const htmlFiles = await glob(htmlFilePattern, { fs })
    if (!htmlFiles.length) {
        logger.warn(`No HTML files found in ${clientDir}, skipping UI build.`)
        return
    }

    // This is the destination for the build output
    const staticContentDir = path.join(rootDir, config.staticContent.buildDir)
    // Clean up any previous build output
    fs.rmSync(staticContentDir, { recursive: true, force: true })

    // Call the rollup build
    const rollupBundle = await rollup({
        // Use the file system module provided by the build environment
        fs,
        // Search all HTML files in the client directory to find entry points
        input: htmlFilePattern,
        plugins: [
            // Rewrite the Tailwind CSS (operator fallbacks, quirks-mode hover) before the SDK's Sass step.
            // It must be first (see now.tailwind.mjs).
            cssCompatPlugin(),
            // Use the default set of ServiceNow plugins for Rollup
            // configured for the scope name and root directory
            servicenowFrontEndPlugins({
                scope: config.scope,
                rootDir: clientDir,
                projectRootDir: rootDir,
                registerExplicitId,
                // When true -- Pages built with NowSDK will be editable on instance and through Build Agent
                //
                //   Set editableSourceCodeOnInstance to the value below to override
                //   which files are included when deployed to a ServiceNow instance
                //   editableSourceCodeOnInstance: {
                //       excludePatterns: [
                //         '**/node_modules/**',
                //         '**/dist/**',
                //         '**/build/**',
                //         '**/.now/**',
                //         '**/.git/**',
                //         '**/*.min.js',
                //         '**/*.bundle.js',
                //     ],
                //   },
                editableSourceCodeOnInstance: config.packageSourceCodeOnInstance,
            }),
            // Minify the CSS after the SDK preset. The preset's Sass step re-expands CSS,
            // so this plugin has to come after servicenowFrontEndPlugins(...).
            minifyCssPlugin(),
            // Preload the stylesheet and the vendor chunks from the built index.html. It must come after
            // servicenowFrontEndPlugins(...), which emits index.html and writes the stylesheet URL (see now.preload.mjs).
            preloadAssetsPlugin({ scope: config.scope }),
        ],
    })
    // Write the build output to the configured destination
    // including source maps for JavaScript files
    const rollupOutput = await rollupBundle.write({
        dir: staticContentDir,
        sourcemap: true,
    })
    // Print the build results
    rollupOutput.output.forEach((file) => {
        if (file.type === 'asset') {
            logger.info(`Bundled asset: ${file.fileName} (${file.source.length} bytes)`)
        } else if (file.type === 'chunk') {
            logger.info(`Bundled chunk: ${file.fileName} (${file.code.length} bytes)`)
        }
    })
}
