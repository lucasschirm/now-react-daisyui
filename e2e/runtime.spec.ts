import { expect, test } from '@playwright/test'
import { collectErrors, isInstanceUrl, pageUrl } from './helpers'

// ServiceNow page runtime, checked on a real instance only. The dev server does not reproduce these: it has no
// Prototype.js, no UI page wrapper and no platform theme CSS. See docs/tailwind-daisyui-integration.md.
test.skip(!isInstanceUrl(), 'Instance-only: set E2E_BASE_URL to the showcase UI page on a ServiceNow instance.')

test('the UI page is in quirks mode and Prototype.js is loaded', async ({ page }) => {
    await page.goto(pageUrl('button'), { waitUntil: 'networkidle' })
    expect(await page.evaluate(() => document.compatMode)).toBe('BackCompat')
    expect(await page.evaluate(() => typeof (window as unknown as { Prototype?: unknown }).Prototype)).not.toBe('undefined')
})

test('the generated stylesheet is served minified from the instance', async ({ page }) => {
    const cssUrls: string[] = []
    page.on('response', (response) => {
        if (/\/uxta\/.*assetx\?path=generated\/tailwind\.css/.test(response.url())) cssUrls.push(response.url())
    })
    await page.goto(pageUrl('button'), { waitUntil: 'networkidle' })
    expect(cssUrls.length, 'tailwind.css is requested from /uxta/…assetx').toBeGreaterThan(0)

    const body = await page.evaluate(async (url) => (await fetch(url, { credentials: 'include' })).text(), cssUrls[0])
    const lines = body.split('\n')
    expect(lines.length, 'line count of the served CSS').toBeLessThanOrEqual(5)
    expect(lines.filter((line) => /^\s/.test(line)), 'indented lines in the served CSS').toEqual([])
    expect(body).toContain('.btn')
})

test('Hover Gallery, Hover 3D and Pagination render their children', async ({ page }) => {
    const errors = collectErrors(page)

    await page.goto(pageUrl('hover-gallery'), { waitUntil: 'networkidle' })
    const galleryChildren = await page.locator('figure.hover-gallery').evaluateAll((els) =>
        els.map((el) => el.children.length)
    )
    // The page renders galleries of 2, 4 and 9 items with [...Array(n).keys()]. Prototype.js's Array.from ignores
    // the length of { length: n }, which rendered empty galleries before the fix.
    expect(galleryChildren, 'children per gallery').toEqual([2, 4, 9])

    await page.goto(pageUrl('hover-3d'), { waitUntil: 'networkidle' })
    const cardLayers = await page.locator('.hover-3d').first().evaluate((el) => el.children.length)
    expect(cardLayers, 'a face plus eight layers').toBe(9)

    await page.goto(pageUrl('pagination'), { waitUntil: 'networkidle' })
    const pageButtons = await page.getByRole('group', { name: 'Pagination' }).first().locator('button').count()
    expect(pageButtons, 'previous, page buttons and next').toBeGreaterThan(2)

    expect(errors).toEqual([])
})

// Page loading on the instance (docs/page-loading.md): the built page preloads the stylesheet and the vendor chunks, the
// entry script is async, each file is downloaded once, and the platform's own scripts still run without errors.
test('the page preloads the stylesheet and vendor chunks, and downloads each once', async ({ page }) => {
    const errors = collectErrors(page)
    const requested: string[] = []
    page.on('request', (request) => requested.push(request.url()))
    const response = await page.goto(pageUrl(), { waitUntil: 'networkidle' })
    const html = (await response?.text()) ?? ''

    const stylesheetHref = await page.locator('link[rel="stylesheet"][href*="generated/tailwind.css"]').getAttribute('href')
    expect(stylesheetHref, 'the stylesheet link the bundle adds').toBeTruthy()
    const preloadHref = await page.locator('link[rel="preload"][as="style"][href*="generated/tailwind.css"]').getAttribute('href')
    expect(preloadHref, 'the preload has the exact URL the bundle requests').toBe(stylesheetHref)
    expect(await page.locator('link[rel="modulepreload"][href*="/vendor-react-dom--"]').count()).toBe(1)
    expect(html).toMatch(/<script[^>]*main\.jsdbx[^>]*\basync\b/)

    const count = (pattern: RegExp) => requested.filter((url) => pattern.test(url)).length
    expect(count(/generated\/tailwind\.css/), 'tailwind.css downloads').toBe(1)
    expect(count(/\/vendor-react-dom--[^/]*\.jsdbx/), 'vendor-react-dom downloads').toBe(1)
    await expect(page.locator('#app-loader')).toHaveCount(0)
    expect(errors, 'page errors, including the platform scripts (ui-mega needs process.env, see processShim.ts)').toEqual([])
})

test('the overlay clears well before the time limit on the instance', async ({ page }) => {
    const started = Date.now()
    await page.goto(pageUrl())
    await expect(page.locator('#app-loader')).toHaveCount(0, { timeout: 8_000 })
    expect(Date.now() - started, 'ms from navigation until the overlay was gone').toBeLessThan(8_000)
})

// The real user preference. It is the e2e user's own setting, so the test restores it, and no other test reads it (the
// other specs mock it, see themePreference.ts).
test('the theme preference is saved by the REST API and rendered by the server', async ({ page }) => {
    const api = '/api/x_2350307_twdaisy/theme'
    const call = (method: 'GET' | 'PUT', theme?: string) =>
        page.evaluate(
            async ({ url, method, theme }) => {
                const token = (window as unknown as { g_ck?: string }).g_ck ?? ''
                const response = await fetch(url, {
                    method,
                    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-UserToken': token },
                    body: method === 'PUT' ? JSON.stringify({ theme }) : undefined,
                })
                return { status: response.status, body: (await response.json()) as { result: { theme?: string | null } } }
            },
            { url: api, method, theme }
        )
    const servedHtmlTag = async () => {
        const response = await page.goto(pageUrl())
        return /<html\b[^>]*>/.exec((await response?.text()) ?? '')?.[0] ?? ''
    }

    await page.goto(pageUrl())
    const original = (await call('GET')).body.result.theme ?? ''
    try {
        expect((await call('PUT', 'sand')).status).toBe(200)
        expect((await call('GET')).body.result.theme).toBe('sand')
        expect(await servedHtmlTag()).toContain('data-theme="sand"')
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')

        expect((await call('PUT', 'synthwave')).status, 'an unknown theme is rejected').toBe(400)

        expect((await call('PUT', '')).status).toBe(200)
        expect(await servedHtmlTag()).toContain('data-theme="null"')
        await expect(page.locator('#app-loader')).toHaveCount(0)
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
    } finally {
        await call('PUT', original)
    }
})
