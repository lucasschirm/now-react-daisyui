import type { Page } from '@playwright/test'
import { collectErrors, isInstanceUrl, pageUrl } from './helpers'
import { expect, test } from './themePreference'

// The loading overlay and the reveal gate (index.html, src/client/loading/pageReveal.ts). See docs/page-loading.md.

const LOADER = '#app-loader'
const TAILWIND_CSS = (url: URL) => url.href.includes('generated/tailwind.css')

type FrameRecord = { covered: boolean; styled: boolean; content: boolean }
type RevealRecord = { themeAtReveal: string | null; transitionsAfterReveal: number; loaderOpacityAtDone: string | null }

// Records, from the first script on the page: every animation frame (is the page covered by the overlay, is Tailwind
// applied, has React rendered), the theme on <html> when html.app-loading is removed, the CSS transitions running one
// frame later (outside the overlay), and the overlay's opacity at the moment it is marked done.
async function recordLoading(page: Page): Promise<void> {
    await page.addInitScript(() => {
        const frames: FrameRecord[] = []
        const reveal: RevealRecord = { themeAtReveal: null, transitionsAfterReveal: -1, loaderOpacityAtDone: null }
        Object.assign(window, { __frames: frames, __reveal: reveal })
        const tailwindApplied = () => {
            const link = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="generated/tailwind.css"]')
            return link !== null && link.sheet !== null
        }
        const covered = () => {
            const loader = document.getElementById('app-loader')
            return loader !== null && Number(getComputedStyle(loader).opacity) > 0.99
        }
        const onFrame = () => {
            const root = document.getElementById('root')
            frames.push({ covered: covered(), styled: tailwindApplied(), content: !!root && root.childElementCount > 0 })
            if (frames.length < 600) requestAnimationFrame(onFrame)
        }
        requestAnimationFrame(onFrame)
        let wasLoading = true
        new MutationObserver(() => {
            const html = document.documentElement
            if (wasLoading && !html.classList.contains('app-loading') && html.isConnected && document.getElementById('root')) {
                wasLoading = false
                reveal.themeAtReveal = html.getAttribute('data-theme')
                requestAnimationFrame(() => {
                    reveal.transitionsAfterReveal = document
                        .getAnimations()
                        .filter((animation) => animation instanceof CSSTransition)
                        .filter((animation) => {
                            const target = (animation.effect as KeyframeEffect | null)?.target
                            return !(target instanceof Element && target.closest('#app-loader'))
                        }).length
                })
            }
            const loader = document.getElementById('app-loader')
            if (loader && reveal.loaderOpacityAtDone === null && loader.classList.contains('app-loader--done')) {
                reveal.loaderOpacityAtDone = getComputedStyle(loader).opacity
            }
        }).observe(document, { attributes: true, subtree: true, attributeFilter: ['class'] })
    })
}

async function framesOf(page: Page): Promise<FrameRecord[]> {
    return page.evaluate(() => (window as unknown as { __frames: FrameRecord[] }).__frames)
}

async function revealOf(page: Page): Promise<RevealRecord> {
    return page.evaluate(() => (window as unknown as { __reveal: RevealRecord }).__reveal)
}

test('the overlay covers the page until it is styled and rendered, then goes', async ({ page }) => {
    const errors = collectErrors(page)
    await recordLoading(page)
    await page.goto(pageUrl('button'))
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect(page.locator('main h1')).toBeVisible()

    const frames = await framesOf(page)
    expect(frames.length, 'frames recorded').toBeGreaterThan(0)
    const unstyled = frames.filter((frame) => frame.content && !frame.styled && !frame.covered)
    expect(unstyled, 'frames that showed React content without the stylesheet').toEqual([])
    const lastCovered = frames.map((frame) => frame.covered).lastIndexOf(true)
    expect(lastCovered, 'the overlay covered at least one frame').toBeGreaterThanOrEqual(0)
    const empty = frames.slice(lastCovered + 1).filter((frame) => !frame.content)
    expect(empty.length, 'frames after the overlay started to fade with an empty #root').toBe(0)
    expect(await page.locator('html').getAttribute('class')).not.toContain('app-loading')
    await expect(page.locator('#root')).not.toHaveAttribute('inert')
    expect(errors).toEqual([])
})

test('while loading, the overlay is an indeterminate progress bar and the page behind it is inert', async ({ page }) => {
    await page.route(TAILWIND_CSS, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1_500))
        await route.continue().catch(() => {})
    })
    await page.goto(pageUrl(), { waitUntil: 'commit' })
    await expect(page.getByRole('progressbar', { name: 'Loading the showcase' })).toBeAttached()
    await expect(page.locator('#root')).toHaveAttribute('inert')
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect(page.locator('#root')).not.toHaveAttribute('inert')
})

// The stylesheet is held back so React commits first, unstyled, as it can on a slow network. Without the
// html.app-loading guard in index.html, the elements would then animate from their unstyled values when it lands.
test('no CSS transition runs from the unstyled look when the overlay fades', async ({ page }) => {
    await recordLoading(page)
    await page.route(TAILWIND_CSS, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1_500))
        await route.continue().catch(() => {})
    })
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect.poll(async () => (await revealOf(page)).transitionsAfterReveal).toBeGreaterThanOrEqual(0)
    expect((await revealOf(page)).transitionsAfterReveal, 'CSS transitions running one frame after the reveal').toBe(0)
})

test('the saved theme is on <html> before the overlay fades', async ({ page, themePreference }) => {
    themePreference.theme = 'dark'
    await recordLoading(page)
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    expect((await revealOf(page)).themeAtReveal).toBe('dark')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('with no saved theme, the rendered "null" is removed so daisyUI follows the browser', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect(page.locator('html')).not.toHaveAttribute('data-theme')
})

test('the dev server reads the theme through the REST API', async ({ page, themePreference }) => {
    test.skip(isInstanceUrl(), 'Dev only: the instance renders the theme on the server.')
    themePreference.theme = 'sand'
    const themeRequest = page.waitForRequest((request) => request.url().includes('/api/x_2350307_twdaisy/theme'))
    await page.goto(pageUrl())
    expect((await themeRequest).method()).toBe('GET')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
    await expect(page.locator(LOADER)).toHaveCount(0)
})

test('a picked theme is saved with PUT', async ({ page, themePreference }) => {
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    const put = page.waitForRequest((request) => request.url().includes('/api/x_2350307_twdaisy/theme') && request.method() === 'PUT')
    // With no saved theme the page shows Sand, so the switch flips to Sand dark.
    await page.locator('nav[aria-label="Sidebar Navigation"] [role="switch"]').click()
    expect((await put).postDataJSON()).toEqual({ theme: 'sand-dark' })
    await expect.poll(() => themePreference.saved).toEqual(['sand-dark'])
})

test('the overlay still clears when the stylesheet fails to load', async ({ page }) => {
    await page.route(TAILWIND_CSS, (route) => route.abort())
    await page.goto(pageUrl(), { waitUntil: 'commit' })
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect(page.locator('main')).toContainText('Each page shows one daisyUI component')
})

test('the overlay clears after the time limit when the stylesheet never arrives', async ({ page }) => {
    test.setTimeout(45_000)
    let release: () => void = () => {}
    const held = new Promise<void>((resolve) => {
        release = resolve
    })
    await page.route(TAILWIND_CSS, async (route) => {
        await held
        await route.continue().catch(() => {})
    })
    await page.goto(pageUrl(), { waitUntil: 'commit' })
    await expect(page.locator('main')).toBeAttached()
    // Still covered well before the 10 s limit (REVEAL_TIME_LIMIT_MS in pageReveal.ts).
    await page.waitForTimeout(3_000)
    await expect(page.locator(LOADER)).toBeAttached()
    await expect(page.locator(LOADER)).toHaveCount(0, { timeout: 15_000 })
    release()
})

test('without JavaScript the overlay hides itself after 12 s', async ({ page }) => {
    test.setTimeout(45_000)
    // The entry chunk never arrives, so no script can remove the overlay. Only the CSS animation in index.html can.
    await page.route(/\/main\.[a-z]+(\?|$)/, (route) => route.abort())
    await page.goto(pageUrl(), { waitUntil: 'commit' })
    await expect(page.locator(LOADER)).toBeVisible()
    await page.waitForTimeout(5_000)
    await expect(page.locator(LOADER)).toBeVisible()
    await expect(page.locator(LOADER)).toBeHidden({ timeout: 15_000 })
})

test('with reduced motion the overlay is hidden at once, without a fade', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await recordLoading(page)
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    expect((await revealOf(page)).loaderOpacityAtDone).toBe('0')
})

// The overlay is styled by index.html's own <style>, before Tailwind loads. Its colours must match the theme the page
// then shows, so the reveal does not flash: with no saved theme that is Sand, or Sand dark when the browser prefers dark.
async function overlayColours(page: Page): Promise<{ background: string; color: string }> {
    return page.evaluate(() => {
        const probe = document.createElement('div')
        probe.className = 'app-loader'
        document.body.appendChild(probe)
        const style = getComputedStyle(probe)
        const colours = { background: style.backgroundColor, color: style.color }
        probe.remove()
        return colours
    })
}

for (const [scheme, theme, background, color] of [
    ['light', 'sand', 'rgb(237, 236, 233)', 'rgb(14, 78, 105)'],
    ['dark', 'sand-dark', 'rgb(13, 13, 12)', 'rgb(227, 226, 223)'],
] as const) {
    test(`with no saved theme the overlay uses ${theme} in a ${scheme} browser`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme })
        await page.goto(pageUrl())
        await expect(page.locator(LOADER)).toHaveCount(0)
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
        expect(await overlayColours(page)).toEqual({ background, color })
    })
}

test('a saved light theme keeps the light overlay', async ({ page, themePreference }) => {
    themePreference.theme = 'light'
    await page.goto(pageUrl())
    await expect(page.locator(LOADER)).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await overlayColours(page)).toEqual({ background: 'rgb(238, 238, 238)', color: 'rgb(61, 61, 61)' })
})
