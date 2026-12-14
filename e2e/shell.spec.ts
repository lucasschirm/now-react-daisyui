import { expect, test, type Page } from '@playwright/test'
import { themes, type Theme } from '../src/client/themes'
import { baseUrl, collectErrors, componentSlugs, pageUrl } from './helpers'

// The showcase shell: the Employee Slate rail (52px collapsed, 18rem expanded), the tablet overlay, the phone top bar and
// menu, the theme switcher and query-string routing. The numbers come from the Employee Slate captures (kept locally in
// docs/superpowers/captures) and are explained in docs/showcase-shell.md.

const NAV = 'nav[aria-label="Sidebar Navigation"]'
const TOGGLE = 'button[aria-label="Expand sidebar navigation"]'
const COLLAPSE = 'button[aria-label="Collapse sidebar navigation"]'
const HOME_TEXT = 'Each page shows one daisyUI component'
const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'
const RAIL_LABEL = 'Components showcase'
// The Sand surface, which is also the page card's background (--es-surface in sand).
const SAND_SURFACE = 'rgb(237, 236, 233)'
// The page card: the shell's scroll container (data-card in Shell.tsx).
const CARD = '[data-card]'

// Expected colours for the Sand themes, as 8-bit sRGB. They pin the mapping in docs/sand-theme.md, so a changed token
// fails here even though the probe check below still matches the theme's own variables.
const SAND_EXPECTED: Record<string, { base100: string; primary: string }> = {
    sand: { base100: 'rgb(255, 255, 255)', primary: 'rgb(14, 78, 105)' },
    'sand-dark': { base100: 'rgb(13, 13, 12)', primary: 'rgb(11, 77, 103)' },
}

// Opens a page with the shell in place. With a theme, the choice is written on the same origin first, so the page loads
// with it. Then it waits for the stylesheet: on the instance the generated CSS is served from /uxta/ and can land after
// React's first render. The nav is `absolute` in the class list, so its computed position shows the CSS has applied.
async function gotoShell(page: Page, slug?: string, theme?: Theme): Promise<void> {
    if (theme !== undefined) {
        await page.goto(pageUrl())
        await page.evaluate((value) => localStorage.setItem('showcase-theme', value), theme)
    }
    await page.goto(pageUrl(slug))
    await expect.poll(() => page.locator(NAV).evaluate((el) => getComputedStyle(el).position)).toBe('absolute')
}

// The nav width, read inside the page at the same moment as the rest of the page.
async function navWidth(page: Page): Promise<number> {
    return page.locator(NAV).evaluate((el) => el.getBoundingClientRect().width)
}

async function pickTheme(page: Page, theme: string): Promise<void> {
    await page.locator('header .dropdown [role=button]').click()
    await page.locator(`header input.theme-controller[value=${theme}]`).check()
    // Blur the picked radio so the menu closes, as a click outside would.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
}

// Reads the page's own background-color and colour through probe elements that use the utility classes. The probe
// returns the colours in the same computed format as the page, so no colour-space conversion is needed.
async function probeColors(page: Page): Promise<{ body: string; primary: string; probeBase: string; probePrimary: string }> {
    return page.evaluate(() => {
        const probe = (className: string) => {
            const element = document.createElement('div')
            element.className = className
            document.body.appendChild(element)
            const color = getComputedStyle(element).backgroundColor
            element.remove()
            return color
        }
        const btn = document.querySelector('.btn-primary')
        return {
            body: getComputedStyle(document.body).backgroundColor,
            primary: btn ? getComputedStyle(btn).backgroundColor : '',
            probeBase: probe('bg-base-100'),
            probePrimary: probe('bg-primary'),
        }
    })
}

// Converts a computed colour to 8-bit sRGB by painting it on a canvas. Used for the literal Sand values only.
async function toRgb(page: Page, css: string): Promise<string> {
    return page.evaluate((color) => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
        context.fillStyle = '#000'
        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return `rgb(${r}, ${g}, ${b})`
    }, css)
}

test.describe('routing', () => {
    test('an unknown component shows the home page', async ({ page }) => {
        await page.goto(pageUrl('nope'))
        await expect(page.locator('main')).toContainText(HOME_TEXT)
    })

    test('the retired experience parameter is ignored and the showcase home shows', async ({ page }) => {
        const errors = collectErrors(page)
        // The removed route. The router ignores it, so the showcase home renders as it does without it.
        await page.goto(`${baseUrl()}?experience=employee-slate`)
        await expect(page.locator('main h1')).toHaveText(SITE_TITLE)
        await expect(page.locator(NAV)).toBeVisible()
        expect(errors).toEqual([])
    })

    test('back and forward move between home and a component', async ({ page }) => {
        await gotoShell(page)
        await page.locator(`${NAV} a[href="?component=button"]`).click()
        await expect(page.locator('main h1')).toHaveText('Button')
        await page.goBack()
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await page.goForward()
        await expect(page.locator('main h1')).toHaveText('Button')
    })
})

test.describe('shell', () => {
    test('renders the rail and the page card with styles applied', async ({ page }) => {
        const errors = collectErrors(page)
        await gotoShell(page, undefined, 'sand')
        const nav = page.locator(NAV)
        await expect(nav).toBeVisible()
        // The rail is absolutely positioned inside its 52px column, and the page card paints the theme's surface.
        expect(await nav.evaluate((el) => getComputedStyle(el).position)).toBe('absolute')
        expect(await page.locator(CARD).evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
        expect(errors).toEqual([])
    })

    test('the switcher offers every theme', async ({ page }) => {
        await page.goto(pageUrl())
        const values = await page.locator('header input.theme-controller').evaluateAll((els) =>
            els.map((el) => (el as HTMLInputElement).value)
        )
        expect(values).toEqual([...themes])
    })

    test('every home card shows its page icon', async ({ page }) => {
        await page.goto(pageUrl())
        const cards = page.locator('main a.card[href^="?component="]')
        await expect(cards).toHaveCount(componentSlugs().length)
        // Each card has exactly one lucide svg before its title.
        for (const card of await cards.all()) await expect(card.locator('svg.lucide')).toHaveCount(1)
    })

    for (const theme of themes) {
        test(`theme ${theme}: switch, persist, survive reload and paint the page`, async ({ page }) => {
            const errors = collectErrors(page)
            await page.goto(pageUrl('button'))
            await pickTheme(page, theme)

            await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
            expect(await page.evaluate(() => localStorage.getItem('showcase-theme'))).toBe(theme)

            await page.reload()
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
            await expect(page.locator(`header input.theme-controller[value=${theme}]`)).toBeChecked()

            // The page background is the theme's base-100 and the primary button is its primary. The probe elements
            // carry the utility classes, so the expected colours come from the theme itself. Poll, because daisyUI
            // animates background-color and the first read can catch the previous colour.
            await expect
                .poll(async () => {
                    const c = await probeColors(page)
                    return c.body === c.probeBase && c.primary === c.probePrimary
                })
                .toBe(true)

            const sand = SAND_EXPECTED[theme]
            if (sand) {
                const colors = await probeColors(page)
                expect(await toRgb(page, colors.body)).toBe(sand.base100)
                expect(await toRgb(page, colors.primary)).toBe(sand.primary)
            }
            expect(errors).toEqual([])
        })
    }

    test('a stale stored theme falls back to the default without errors', async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(pageUrl())
        await page.evaluate(() => localStorage.setItem('showcase-theme', 'synthwave'))
        await page.reload()
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
        expect(await page.locator('header input.theme-controller:checked').count()).toBe(0)
        expect(errors).toEqual([])
    })
})

test.describe('rail', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('rail starts collapsed and matches the capture', async ({ page }) => {
        await gotoShell(page, undefined, 'sand')
        await expect(page.locator(NAV)).toBeVisible()
        expect(await navWidth(page)).toBe(52)
        const home = page.locator(`${NAV} a[href="?"]`)
        // Poll: the late /uxta/ CSS on the instance starts the rail transitions from the unstyled state.
        await expect.poll(async () => (await home.boundingBox())?.x).toBe(12)
        expect(await home.boundingBox()).toMatchObject({ width: 40, height: 40 })
        expect(await home.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('9999px')
        // The divider is w-11/12 with mx-2 (see "Rail" in docs/showcase-shell.md): x = 20, width about 25.7px collapsed.
        await expect.poll(async () => (await page.locator(`${NAV} .h-px`).first().boundingBox())?.x).toBe(20)
        const divider = await page.locator(`${NAV} .h-px`).first().boundingBox()
        expect(divider?.width).toBeGreaterThanOrEqual(25)
        expect(divider?.width).toBeLessThanOrEqual(26.5)
        expect(await page.locator(CARD).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(SAND_SURFACE)
        // The card is inset 8px from the rail and from the top, as in the capture.
        expect(await page.locator(CARD).boundingBox()).toMatchObject({ x: 60, y: 8 })
    })

    test('expand animates to 288px, pushes content, persists', async ({ page }) => {
        const errors = collectErrors(page)
        await gotoShell(page)
        // One evaluate: the click and both samples happen in the page, so Node-to-browser latency cannot skew the timing.
        const samples = await page.evaluate(
            () =>
                new Promise<{ at100: number; at400: number }>((resolve) => {
                    const nav = document.querySelector('nav[aria-label="Sidebar Navigation"]') as HTMLElement
                    const toggle = document.querySelector('button[aria-label="Expand sidebar navigation"]') as HTMLElement
                    toggle.click()
                    const result = { at100: 0, at400: 0 }
                    setTimeout(() => {
                        result.at100 = nav.getBoundingClientRect().width
                    }, 100)
                    setTimeout(() => {
                        result.at400 = nav.getBoundingClientRect().width
                        resolve(result)
                    }, 400)
                })
        )
        expect(samples.at100).toBeGreaterThan(52)
        expect(samples.at100).toBeLessThan(288)
        expect(samples.at400).toBe(288)
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
        expect(await page.locator(CARD).evaluate((el) => el.getBoundingClientRect().x)).toBe(296)
        await expect(page.getByText(RAIL_LABEL, { exact: true })).toBeVisible()

        await page.reload()
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(errors).toEqual([])
    })

    test('every registry page has a rail link with an icon, and Home has one too', async ({ page }) => {
        await gotoShell(page)
        const links = await page.locator(`${NAV} a[href^="?"]`).evaluateAll((els) =>
            els.map((el) => ({ href: el.getAttribute('href'), icons: el.querySelectorAll('svg.lucide').length }))
        )
        const expected = ['?', ...componentSlugs().map((slug) => `?component=${slug}`)].sort()
        expect(links.map((link) => link.href).sort()).toEqual(expected)
        for (const link of links) expect(link.icons, link.href ?? '').toBe(1)
    })

    test('items do not move vertically when the rail expands', async ({ page }) => {
        await gotoShell(page)
        const links = page.locator(`${NAV} a[href^="?"]`)
        const count = await links.count()
        const picks = [0, Math.floor(count / 2), count - 1]
        const before = await Promise.all(picks.map((i) => links.nth(i).boundingBox()))
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        const after = await Promise.all(picks.map((i) => links.nth(i).boundingBox()))
        expect(after.map((box) => box?.y)).toEqual(before.map((box) => box?.y))
    })

    test('a rail link renders its page, marks it current and sets the title', async ({ page }) => {
        const errors = collectErrors(page)
        await gotoShell(page)
        const link = page.locator(`${NAV} a[href="?component=button"]`)
        await link.click()
        await expect(page).toHaveURL(/component=button$/)
        expect(page.url()).not.toContain('#')
        await expect(link).toHaveAttribute('aria-current', 'page')
        await expect(page.locator('main h1')).toHaveText('Button')
        await expect(page).toHaveTitle(`Button · ${SITE_TITLE}`)
        expect(errors).toEqual([])
    })

    test('the active item is scrolled into view on load', async ({ page }) => {
        // The last item of the rail (the end of the Mockup group), which is off-screen when the rail is collapsed.
        await gotoShell(page)
        const href = await page.locator(`${NAV} a[href^="?component="]`).last().getAttribute('href')
        const slug = (href ?? '').replace('?component=', '')
        expect(slug).not.toBe('')
        await gotoShell(page, slug)
        await expect(page.locator(`${NAV} a[href="?component=${slug}"]`)).toBeInViewport()
    })

    test('storage blocked still works', async ({ page }) => {
        await page.addInitScript(() => {
            const blocked = () => {
                throw new Error('storage blocked')
            }
            Storage.prototype.getItem = blocked
            Storage.prototype.setItem = blocked
        })
        const errors = collectErrors(page)
        await gotoShell(page)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        // The dev runtime logs "Failed to clear all caches" when storage is blocked. The showcase home does the same,
        // so that one message is not the shell's. Every other error still fails the test.
        expect(errors.filter((error) => !error.includes('Failed to clear all caches'))).toEqual([])
    })
})

test.describe('rail at 1280x600', () => {
    test.use({ viewport: { width: 1280, height: 600 } })

    const SCROLL = '[data-rail-scroll]'
    const FOOTER = '[data-rail-footer]'

    test('a tooltip low in the list is not clipped', async ({ page }) => {
        await gotoShell(page)
        const slug = componentSlugs().at(-1) ?? ''
        const link = page.locator(`${NAV} a[href="?component=${slug}"]`)
        const name = (await link.locator('span').textContent()) ?? ''
        await link.focus()
        const tooltip = page.getByRole('tooltip')
        await expect(tooltip).toBeVisible()
        await expect(tooltip).toHaveText(name)
        const box = await tooltip.boundingBox()
        expect(box).not.toBeNull()
        expect(box!.y).toBeGreaterThanOrEqual(0)
        expect(box!.y + box!.height).toBeLessThanOrEqual(600)
        expect(box!.x).toBeGreaterThanOrEqual(52)
        expect(box!.x + box!.width).toBeLessThanOrEqual(1280)
        await page.locator(`${NAV} a[href="?"]`).hover()
        await expect(tooltip).toHaveText('Home')
    })

    test('the tooltip hides when the rail scrolls and when the pointer leaves', async ({ page }) => {
        await gotoShell(page)
        const slug = componentSlugs().at(-1) ?? ''
        await page.locator(`${NAV} a[href="?component=${slug}"]`).focus()
        const tooltip = page.getByRole('tooltip')
        await expect(tooltip).toBeVisible()
        await page.locator(SCROLL).evaluate((el) => el.dispatchEvent(new Event('scroll')))
        await expect(tooltip).toHaveCount(0)
        await page.locator(`${NAV} a[href="?"]`).hover()
        await expect(tooltip).toBeVisible()
        await page.mouse.move(700, 300)
        await expect(tooltip).toHaveCount(0)
    })

    test('the toggle has a tooltip while collapsed and none while expanded', async ({ page }) => {
        await gotoShell(page)
        await page.locator(TOGGLE).hover()
        await expect(page.getByRole('tooltip')).toHaveText('Expand')
        await page.locator(TOGGLE).click()
        await expect(page.getByRole('tooltip')).toHaveCount(0)
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
        await page.locator(COLLAPSE).hover()
        await expect(page.getByRole('tooltip')).toHaveCount(0)
    })

    test('deep link keeps the active item in view', async ({ page }) => {
        const slug = componentSlugs().at(-1) ?? ''
        await gotoShell(page, slug)
        const item = await page.locator(`${NAV} a[aria-current="page"]`).boundingBox()
        const region = await page.locator(SCROLL).boundingBox()
        expect(item).not.toBeNull()
        expect(region).not.toBeNull()
        expect(item!.y).toBeGreaterThanOrEqual(region!.y)
        expect(item!.y + item!.height).toBeLessThanOrEqual(region!.y + region!.height)
    })

    test('short viewport keeps the bottom controls visible', async ({ page }) => {
        await gotoShell(page)
        const footer = await page.locator(FOOTER).boundingBox()
        expect(footer).not.toBeNull()
        expect(footer!.y).toBeGreaterThanOrEqual(0)
        expect(footer!.y + footer!.height).toBeLessThanOrEqual(600)
        const scrollable = await page.locator(SCROLL).evaluate((el) => el.scrollHeight > el.clientHeight)
        expect(scrollable).toBe(true)
    })

    test('keyboard reaches rail items in order', async ({ page }) => {
        await gotoShell(page)
        await page.locator(TOGGLE).focus()
        await page.keyboard.press('Tab')
        await expect(page.locator(':focus')).toHaveAttribute('href', '?')
        await page.keyboard.press('Tab')
        await expect(page.locator(':focus')).toHaveAttribute('href', '?component=button')
        await page.keyboard.press('Tab')
        await expect(page.locator(':focus')).toHaveAttribute('href', '?component=dropdown')
    })

    test('the rail scrollbar takes no width', async ({ page }) => {
        await gotoShell(page)
        expect(await page.locator(SCROLL).evaluate((el: HTMLElement) => el.offsetWidth - el.clientWidth)).toBe(0)
    })
})

test.describe('tablet', () => {
    test.use({ viewport: { width: 900, height: 800 } })

    test('the expanded rail overlays and collapses after a pick', async ({ page }) => {
        await gotoShell(page, undefined, 'sand')
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(await page.locator(NAV).evaluate((el) => getComputedStyle(el).zIndex)).toBe('9999')
        // The aside keeps its 52px column, so the content does not move.
        expect(await page.locator(NAV).locator('xpath=..').evaluate((el) => el.getBoundingClientRect().width)).toBe(52)
        expect(await page.locator(CARD).evaluate((el) => el.getBoundingClientRect().x)).toBe(60)

        await page.locator(`${NAV} a[href="?component=badge"]`).click()
        await expect(page.locator('main h1')).toHaveText('Badge')
        await expect.poll(() => navWidth(page)).toBe(52)
    })
})

test.describe('phone width', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('the top bar menu opens, lists every page, closes on pick, overlay and Escape', async ({ page }) => {
        await gotoShell(page)
        await expect(page.locator(NAV)).toBeHidden()
        // At phone width the card has no inset: it starts at the top-left corner, and its top padding clears the top bar.
        expect(await page.locator(CARD).boundingBox()).toMatchObject({ x: 0, y: 0 })
        const dialog = page.getByRole('dialog', { name: 'Navigation' })
        const expand = page.getByRole('button', { name: 'Expand Menu' })

        await expand.click()
        await expect(dialog).toBeVisible()
        // The panel is 4/5 of the 390px phone width (see "Phone" in docs/showcase-shell.md).
        expect(await dialog.evaluate((el) => (el.firstElementChild as HTMLElement).getBoundingClientRect().width)).toBe(312)
        await expect(dialog).toContainText(RAIL_LABEL)
        expect(await dialog.locator('a[href^="?"]').count()).toBe(componentSlugs().length + 1)

        await dialog.locator('a[href="?component=button"]').click()
        await expect(dialog).toHaveCount(0)
        await expect(page.locator('main h1')).toHaveText('Button')

        await expand.click()
        await expect(dialog).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialog).toHaveCount(0)

        await expand.click()
        await expect(dialog).toBeVisible()
        await page.mouse.click(370, 400)
        await expect(dialog).toHaveCount(0)
    })

    test('resize with the rail expanded: hidden at phone width, no menu after a resize, rail still expanded', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await gotoShell(page)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)

        await page.setViewportSize({ width: 390, height: 844 })
        await expect(page.locator(NAV)).toBeHidden()
        const dialog = page.getByRole('dialog', { name: 'Navigation' })
        await expect(dialog).toHaveCount(0)

        await page.getByRole('button', { name: 'Expand Menu' }).click()
        await expect(dialog).toBeVisible()
        await page.setViewportSize({ width: 1440, height: 900 })
        await expect(dialog).toHaveCount(0)
        await expect.poll(() => navWidth(page)).toBe(288)
    })
})
