/**
 * Preload links for the UI page, written into the built index.html. Used by now.prebuild.mjs (production build only).
 *
 * Why this file exists: the SDK does not put the stylesheet in the HTML. The bundle adds the <link> for
 * /uxta/<id>.assetx?path=generated/tailwind.css&v=<hash> when main.jsdbx runs, so without a preload the CSS download
 * starts only after all the JavaScript has arrived. The vendor chunks (React) are likewise found only once main.jsdbx
 * has downloaded. A preload in <head> starts both downloads with the HTML. The URLs carry build hashes, so they are read
 * from the bundle here rather than written by hand. See docs/page-loading.md.
 *
 * Everything here is plain Node, so it can be copied into another app's hooks unchanged.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

// The stylesheet URL the SDK's Sass step writes into the entry chunk (react-plugins.ts, getExtractNameAndUrl).
const STYLESHEET_URL = /\/uxta\/[0-9a-f]+\.assetx\?path=generated\/tailwind\.css&v=[0-9a-z]+/

/**
 * Inserts preload links as the first children of <head>. A link whose href is already in the HTML is not added
 * again, so running it twice changes nothing.
 *
 * styleHrefs become <link rel="preload" as="style">, moduleHrefs become <link rel="modulepreload">.
 * Throws when the HTML has no <head>.
 */
export function addPreloadLinks(html, { styleHrefs = [], moduleHrefs = [] }) {
    const head = /<head(\s[^>]*)?>/i.exec(html)
    if (head === null) throw new Error('addPreloadLinks: the HTML has no <head> element.')
    const links = [
        ...styleHrefs.map((href) => ({ href, tag: `<link rel="preload" href="${href}" as="style"/>` })),
        ...moduleHrefs.map((href) => ({ href, tag: `<link rel="modulepreload" href="${href}"/>` })),
    ].filter(({ href }) => !html.includes(`href="${href}"`))
    if (links.length === 0) return html
    const insertAt = head.index + head[0].length
    const block = links.map(({ tag }) => `\n    ${tag}`).join('')
    return html.slice(0, insertAt) + block + html.slice(insertAt)
}

// A static import of a sibling chunk, as the minified entry chunk writes it: from"./vendor-react-dom--96f53efb.jsdbx".
const SIBLING_IMPORT = /(?:\bfrom|\bimport)\s*["']\.\/([^"'/]+\.jsdbx)["']/g

/**
 * The files a chunk imports statically from its own folder (the vendor chunks). External /uxasset/ imports are left out.
 */
export function findSiblingImports(code) {
    return [...new Set([...code.matchAll(SIBLING_IMPORT)].map((match) => match[1]))]
}

/**
 * Finds the Tailwind stylesheet URL in the bundle's JavaScript. Returns null when there is none.
 */
export function findStylesheetUrl(code) {
    const match = STYLESHEET_URL.exec(code)
    return match === null ? null : match[0]
}

/**
 * A Rollup plugin that adds the preload links to every HTML file in the build output:
 *   - the Tailwind stylesheet, as rel="preload" as="style" with the exact URL the bundle requests, so the bundle's own
 *     <link rel="stylesheet"> is served from the browser cache;
 *   - the entry chunk's static imports (the vendor chunks), as rel="modulepreload", at the URL the browser resolves the
 *     relative import to: /uxasset/externals/<scope>/<file>, the folder the SDK deploys the chunks to.
 *
 * It runs in writeBundle and rewrites the written HTML file, because the SDK's Rollup wrapper renames the vendor chunks
 * to their content hash in its own generateBundle, after the plugins in this list have run (isomorphic-rollup
 * src/rollup/index.ts, extractLargeModules). Put it after servicenowFrontEndPlugins(...). The build fails when no
 * stylesheet URL is found, because a missing preload brings the late-CSS problem back without any other sign.
 */
export function preloadAssetsPlugin({ scope }) {
    return {
        name: 'preload-assets',
        writeBundle(options, bundle) {
            const files = Object.values(bundle)
            const entries = files.filter((file) => file.type === 'chunk' && file.isEntry)
            const stylesheetUrl = entries.map((chunk) => findStylesheetUrl(chunk.code)).find((url) => url !== null)
            if (!stylesheetUrl) {
                this.error(
                    'preload-assets: the Tailwind stylesheet URL (/uxta/…generated/tailwind.css) was not found in the entry chunk. ' +
                        'Is generated/tailwind.css still imported from main.tsx, and still over the 14,336-character extraction threshold?'
                )
            }
            const moduleHrefs = entries.flatMap((chunk) =>
                findSiblingImports(chunk.code).map((file) => `/uxasset/externals/${scope}/${file}`)
            )
            for (const asset of files) {
                if (asset.type !== 'asset' || !asset.fileName.endsWith('.html')) continue
                const htmlPath = path.join(options.dir, asset.fileName)
                const html = readFileSync(htmlPath, 'utf8')
                writeFileSync(htmlPath, addPreloadLinks(html, { styleHrefs: [stylesheetUrl], moduleHrefs }))
            }
        },
    }
}
