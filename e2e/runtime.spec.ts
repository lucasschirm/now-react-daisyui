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
