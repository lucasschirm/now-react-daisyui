import { expect, test, type Page } from '@playwright/test'
import { themes } from '../src/client/themes'
import { collectErrors, componentSlugs, pageUrl } from './helpers'

// The shell: daisyUI styles, the theme switcher, query-string routing and the phone-width drawer.

const HOME_TEXT = 'Each page shows one daisyUI component'
const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'

// Expected colours for the Sand themes, as 8-bit sRGB. They pin the mapping in docs/sand-theme.md, so a changed token
// fails here even though the probe check below still matches the theme's own variables.
const SAND_EXPECTED: Record<string, { base100: string; primary: string }> = {
    sand: { base100: 'rgb(255, 255, 255)', primary: 'rgb(14, 78, 105)' },
    'sand-dark': { base100: 'rgb(13, 13, 12)', primary: 'rgb(11, 77, 103)' },
}

async function pickTheme(page: Page, theme: string): Promise<void> {
    await page.locator('.navbar .dropdown [role=button]').click()
    await page.locator(`.navbar input.theme-controller[value=${theme}]`).check()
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

test.describe('shell', () => {
    test('renders with daisyUI styles applied', async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(pageUrl())
        await expect(page.locator('.drawer')).toBeVisible()
        const navbar = page.locator('.navbar')
        await expect(navbar).toBeVisible()
        // daisyUI's navbar is a flex row with a background from the theme. Plain unstyled markup would fail both.
        expect(await navbar.evaluate((el) => getComputedStyle(el).display)).toBe('flex')
        expect(await navbar.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
        expect(errors).toEqual([])
    })

    test('the switcher offers every theme', async ({ page }) => {
        await page.goto(pageUrl())
        const values = await page.locator('.navbar input.theme-controller').evaluateAll((els) =>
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
            await expect(page.locator(`.navbar input.theme-controller[value=${theme}]`)).toBeChecked()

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
        expect(await page.locator('.navbar input.theme-controller:checked').count()).toBe(0)
        expect(errors).toEqual([])
    })

    test('an unknown component shows the home page', async ({ page }) => {
        await page.goto(pageUrl('nope'))
        await expect(page.locator('main')).toContainText(HOME_TEXT)
    })

    test('a sidebar link renders its page, marks it active and sets the title', async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(pageUrl())
        const link = page.locator('aside a[href="?component=button"]')
        await link.click()
        await expect(page).toHaveURL(/component=button$/)
        await expect(page.locator('main h1')).toHaveText('Button')
        await expect(link).toHaveClass(/menu-active/)
        await expect(page).toHaveTitle(`Button · ${SITE_TITLE}`)
        expect(page.url()).not.toContain('#')
        expect(errors).toEqual([])
    })

    test('back and forward move between home and a component', async ({ page }) => {
        await page.goto(pageUrl())
        await page.locator('aside a[href="?component=button"]').click()
        await expect(page.locator('main h1')).toHaveText('Button')
        await page.goBack()
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await page.goForward()
        await expect(page.locator('main h1')).toHaveText('Button')
    })
})

test.describe('phone width', () => {
    test.use({ viewport: { width: 375, height: 800 } })

    test('the drawer opens from the toggle and closes after a page is chosen', async ({ page }) => {
        await page.goto(pageUrl())
        const drawer = page.locator('#showcase-drawer')
        await page.locator('label[aria-label="Open sidebar"]').click()
        await expect(drawer).toBeChecked()
        await page.locator('aside a[href="?component=button"]').click()
        await expect(page.locator('main h1')).toHaveText('Button')
        await expect(drawer).not.toBeChecked()
    })
})
