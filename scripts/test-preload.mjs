/**
 * Unit tests for the preload helpers in now.preload.mjs (addPreloadLinks, findStylesheetUrl, findSiblingImports).
 * Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { addPreloadLinks, findSiblingImports, findStylesheetUrl } from '../now.preload.mjs'

const CSS_URL = '/uxta/a2e8e53adaf646b6aa71a5f68e21879d.assetx?path=generated/tailwind.css&v=d6d7351a'
const VENDOR = '/uxasset/externals/x_2350307_twdaisy/vendor-react-dom--96f53efb.jsdbx'
const PAGE = '<g2:evaluate var="jvar_theme">x</g2:evaluate>\n<html data-theme="$[jvar_theme]">\n<head>\n  <title>T</title>\n</head>\n<body></body>\n</html>'

let cases = 0
function check(name, run) {
    cases++
    try {
        run()
    } catch (error) {
        console.error(`test-preload: "${name}" failed`)
        throw error
    }
}

check('the links go first in <head>, preload before modulepreload', () => {
    const html = addPreloadLinks(PAGE, { styleHrefs: [CSS_URL], moduleHrefs: [VENDOR] })
    const head = html.slice(html.indexOf('<head>'))
    assert.ok(head.startsWith(`<head>\n    <link rel="preload" href="${CSS_URL}" as="style"/>\n    <link rel="modulepreload" href="${VENDOR}"/>`))
    assert.ok(html.indexOf('rel="preload"') < html.indexOf('<title>'))
})

check('the HTML before <head> (the Jelly block, <html>) is unchanged', () => {
    const html = addPreloadLinks(PAGE, { styleHrefs: [CSS_URL] })
    assert.equal(html.slice(0, html.indexOf('<head>')), PAGE.slice(0, PAGE.indexOf('<head>')))
})

check('a <head> with attributes is found', () => {
    const html = addPreloadLinks('<html><head lang="en"></head></html>', { styleHrefs: [CSS_URL] })
    assert.ok(html.includes(`<head lang="en">\n    <link rel="preload" href="${CSS_URL}"`))
})

check('running it twice adds nothing the second time', () => {
    const once = addPreloadLinks(PAGE, { styleHrefs: [CSS_URL], moduleHrefs: [VENDOR] })
    assert.equal(addPreloadLinks(once, { styleHrefs: [CSS_URL], moduleHrefs: [VENDOR] }), once)
})

check('no hrefs leaves the HTML as it was', () => {
    assert.equal(addPreloadLinks(PAGE, {}), PAGE)
})

check('HTML without <head> throws', () => {
    assert.throws(() => addPreloadLinks('<html><body></body></html>', { styleHrefs: [CSS_URL] }), /no <head>/)
})

check('the stylesheet URL is read from the insertStyle call, with its hash', () => {
    const code = `!function(css,tagName="style"){}("${CSS_URL}","link");let x=1`
    assert.equal(findStylesheetUrl(code), CSS_URL)
})

check('no stylesheet URL gives null', () => {
    assert.equal(findStylesheetUrl('import"./a.jsdbx";console.log("/uxta/abc.assetx?path=other.css&v=1")'), null)
})

check('sibling imports are listed once, external /uxasset/ imports are not', () => {
    const code =
        '/*__ESM_BODY_START__*/window.process={versions:null};import{a as b}from"./vendor-react-dom--96f53efb.jsdbx";' +
        'import{M}from"./vendor-lucide-react--ce12fc62.jsdbx";import x from"/uxasset/externals/@devsnc/library-uxf/index.jsdbx";' +
        'import{c}from"./vendor-react-dom--96f53efb.jsdbx";'
    assert.deepEqual(findSiblingImports(code), ['vendor-react-dom--96f53efb.jsdbx', 'vendor-lucide-react--ce12fc62.jsdbx'])
})

console.log(`test-preload passed (${cases} cases)`)
