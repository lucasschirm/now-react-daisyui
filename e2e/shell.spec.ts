import { devices, type Locator, type Page } from '@playwright/test'
import { themes, type Theme } from '../src/client/themes'
import { baseUrl, collectErrors, componentSlugs, pageUrl } from './helpers'
import { expect, test, themeStoreFor } from './themePreference'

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

// Opens a page with the shell in place. With a theme, the fixture's saved preference is set first (themePreference.ts),
// so the page loads with it. Then it waits for the stylesheet. The nav is `absolute` in the class list, so its computed
// position shows the CSS has applied.
async function gotoShell(page: Page, slug?: string, theme?: Theme): Promise<void> {
    if (theme !== undefined) themeStoreFor(page).theme = theme
    await page.goto(pageUrl(slug))
    await expect.poll(() => page.locator(NAV).evaluate((el) => getComputedStyle(el).position)).toBe('absolute')
}

// The nav width, read inside the page at the same moment as the rest of the page.
async function navWidth(page: Page): Promise<number> {
    return page.locator(NAV).evaluate((el) => el.getBoundingClientRect().width)
}

// The theme controls (ThemeControls.tsx) sit in the rail (NAV) and in the phone panel (the open dialog). Both render the
// same markup, so each helper takes the container to search in. The default is the rail.
const THEME_BUTTON = 'button[aria-haspopup="menu"][aria-label="Theme"]'
const THEME_MENU = '[role="menu"]'
const SWITCH = '[role="switch"]'
const PHONE_PANEL = 'Navigation'

async function openThemeMenu(page: Page, scope: Locator = page.locator(NAV)): Promise<void> {
    await scope.locator(THEME_BUTTON).click()
    await expect(scope.locator(THEME_MENU)).toBeVisible()
}

// Opens the theme menu and picks a radio. A pick closes the menu.
async function pickTheme(page: Page, theme: string, scope: Locator = page.locator(NAV)): Promise<void> {
    await openThemeMenu(page, scope)
    // A click, not check(): a pick unmounts the menu, so the radio is gone before check() could confirm it.
    await scope.locator(`${THEME_MENU} input.theme-controller[value=${theme}]`).click()
    await expect(scope.locator(THEME_MENU)).toHaveCount(0)
}

// The computed background of an element with the given utility class, read in the page. It is compared with the theme's
// own tokens, so the expected colour comes from the theme, not from a literal.
async function backgroundOf(page: Page, className: string): Promise<string> {
    return page.evaluate((value) => {
        const element = document.createElement('div')
        element.className = value
        document.body.appendChild(element)
        const color = getComputedStyle(element).backgroundColor
        element.remove()
        return color
    }, className)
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

// The header strip at the top of the page card (Shell.tsx, see "Page header" in docs/showcase-shell.md).
const HEADER = '[data-card] > header'

test.describe('page header', () => {
    test('shows the page icon, title and subtitle, and the tab title follows the header title', async ({ page }) => {
        const errors = collectErrors(page)
        await gotoShell(page, 'button')
        const header = page.locator(HEADER)
        await expect(header.locator('h1')).toHaveText('Button')
        await expect(header.locator('p')).toHaveText('A button in a color, style, size or shape')
        await expect(header.locator('svg')).toHaveCount(1)
        await expect(page).toHaveTitle(`Button · ${SITE_TITLE}`)
        // The header title is the page's only <h1>; the intro is the first card.
        await expect(page.locator('main h1')).toHaveCount(1)
        await expect(page.locator('main h2').first()).toHaveText('About the Button')

        await page.locator(`${NAV} a[href="?"]`).click()
        await expect(header.locator('h1')).toHaveText(SITE_TITLE)
        await expect(page).toHaveTitle(SITE_TITLE)
        await expect(page.locator('main h2').first()).toHaveText('About this showcase')
        expect(errors).toEqual([])
    })

    test('the title stays on one line inside the strip, which spans the full card width', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await gotoShell(page, 'fab')
        const header = await page.locator(HEADER).boundingBox()
        const title = page.locator(`${HEADER} h1`)
        expect(header?.height).toBe(56)
        const titleBox = await title.boundingBox()
        expect(titleBox!.y).toBeGreaterThanOrEqual(header!.y)
        expect(titleBox!.y + titleBox!.height).toBeLessThanOrEqual(header!.y + header!.height)
        expect(await title.evaluate((el) => getComputedStyle(el).whiteSpace)).toBe('nowrap')
        // The header row spans the full card, not the centred content column: the icon sits at the card's 16px padding.
        const icon = await page.locator(`${HEADER} svg`).boundingBox()
        const card = await page.locator('[data-card]').boundingBox()
        expect(Math.abs(icon!.x - (card!.x + 16))).toBeLessThanOrEqual(1)
    })
})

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

    test('the theme menu offers every theme', async ({ page }) => {
        await page.goto(pageUrl())
        await openThemeMenu(page)
        const values = await page.locator(`${NAV} ${THEME_MENU} input.theme-controller`).evaluateAll((els) =>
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
        test(`theme ${theme}: switch, persist, survive reload and paint the page`, async ({ page, themePreference }) => {
            const errors = collectErrors(page)
            await page.goto(pageUrl('button'))
            await pickTheme(page, theme)

            await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
            await expect.poll(() => themePreference.theme).toBe(theme)

            await page.reload()
            await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
            await openThemeMenu(page)
            await expect(page.locator(`${NAV} ${THEME_MENU} input.theme-controller[value=${theme}]`)).toBeChecked()
            await page.keyboard.press('Escape')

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

    for (const theme of themes) {
        test(`theme ${theme}: a card is a different colour from the page card`, async ({ page }) => {
            await gotoShell(page, 'button', theme)
            const card = await page.locator('main section.card').first().evaluate((el) => getComputedStyle(el).backgroundColor)
            const pageCard = await page.locator(CARD).evaluate((el) => getComputedStyle(el).backgroundColor)
            expect(card).not.toBe(pageCard)
        })
    }

    test('a stale stored theme falls back to the default without errors', async ({ page, themePreference }) => {
        const errors = collectErrors(page)
        themePreference.theme = 'synthwave'
        await page.goto(pageUrl())
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
        await openThemeMenu(page)
        expect(await page.locator(`${NAV} ${THEME_MENU} input.theme-controller:checked`).count()).toBe(0)
        await page.keyboard.press('Escape')
        expect(errors).toEqual([])
    })
})

test.describe('theme controls', () => {
    test('the theme menu closes on Escape and outside click, returning focus', async ({ page }) => {
        await gotoShell(page, 'button')
        const button = page.locator(`${NAV} ${THEME_BUTTON}`)
        await openThemeMenu(page)
        await page.keyboard.press('Escape')
        await expect(page.locator(`${NAV} ${THEME_MENU}`)).toHaveCount(0)
        await expect(button).toBeFocused()
        await openThemeMenu(page)
        await page.locator('main h1').click()
        await expect(page.locator(`${NAV} ${THEME_MENU}`)).toHaveCount(0)
    })

    test('the switch flips within the family', async ({ page, themePreference }) => {
        const errors = collectErrors(page)
        await gotoShell(page, undefined, 'sand')
        const sw = page.locator(`${NAV} ${SWITCH}`)
        await expect(sw).toHaveAttribute('aria-checked', 'false')
        await sw.click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand-dark')
        await expect(sw).toHaveAttribute('aria-checked', 'true')
        await expect.poll(() => themePreference.theme).toBe('sand-dark')
        await page.reload()
        await expect(page.locator(`${NAV} ${SWITCH}`)).toHaveAttribute('aria-checked', 'true')
        await page.locator(`${NAV} ${SWITCH}`).click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')

        await pickTheme(page, 'light')
        await page.locator(`${NAV} ${SWITCH}`).click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await expect(page.locator(`${NAV} ${SWITCH}`)).toHaveAttribute('aria-checked', 'true')
        expect(errors).toEqual([])
    })

    test('the switch follows prefers-color-scheme with no stored theme', async ({ page, themePreference }) => {
        await page.emulateMedia({ colorScheme: 'dark' })
        await gotoShell(page)
        const sw = page.locator(`${NAV} ${SWITCH}`)
        await expect(sw).toHaveAttribute('aria-checked', 'true')
        await sw.click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
        await expect.poll(() => themePreference.theme).toBe('sand')
        await expect(sw).toHaveAttribute('aria-checked', 'false')
    })

    // With no saved theme the default is Sand, or Sand dark when the browser prefers dark (docs/sand-theme.md).
    for (const scheme of ['light', 'dark'] as const) {
        const expected = scheme === 'dark' ? 'sand-dark' : 'sand'
        test(`with no saved theme a ${scheme} browser gets ${expected}`, async ({ page }) => {
            await page.emulateMedia({ colorScheme: scheme })
            await gotoShell(page)
            await expect(page.locator('html')).not.toHaveAttribute('data-theme')
            await expect.poll(() => backgroundOf(page, 'bg-primary')).toBe(SAND_EXPECTED[expected].primary)
            expect(await backgroundOf(page, 'bg-base-100')).toBe(SAND_EXPECTED[expected].base100)
            const surface = scheme === 'dark' ? SAND_EXPECTED['sand-dark'].base100 : SAND_SURFACE
            await expect.poll(() => page.locator(CARD).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(surface)
            await expect(page.locator(`${NAV} ${SWITCH}`)).toHaveAttribute('aria-checked', scheme === 'dark' ? 'true' : 'false')
        })
    }

    // The active rail item uses the shell's item token: daisyUI's secondary in sand, a neutral grey in the plain themes.
    for (const theme of ['light', 'dark', 'sand'] as const) {
        test(`the active rail item uses the ${theme === 'sand' ? 'secondary' : 'neutral'} pill in ${theme}`, async ({ page }) => {
            await gotoShell(page, 'button', theme)
            const item = page.locator(`${NAV} a[aria-current="page"]`)
            const probe = await backgroundOf(page, 'bg-secondary')
            const color = () => item.evaluate((el) => getComputedStyle(el).backgroundColor)
            if (theme === 'sand') {
                await expect.poll(color).toBe(probe)
            } else {
                await expect.poll(color).not.toBe(probe)
                expect(await color()).not.toBe('rgba(0, 0, 0, 0)')
            }
        })
    }

    for (const theme of ['light', 'dark'] as const) {
        test(`plain theme ${theme} gets a surface and a divider`, async ({ page }) => {
            await gotoShell(page, undefined, theme)
            // The surface is base-300 in light and base-100 in dark (docs/sand-theme.md).
            const surface = theme === 'dark' ? 'bg-base-100' : 'bg-base-300'
            const expected = await backgroundOf(page, surface)
            await expect
                .poll(() => page.locator(CARD).evaluate((el) => getComputedStyle(el).backgroundColor))
                .toBe(expected)
            const divider = await page.locator(`${NAV} .h-px`).first().evaluate((el) => getComputedStyle(el).backgroundColor)
            expect(divider).not.toBe('rgba(0, 0, 0, 0)')
        })
    }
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
        await page.locator(`${NAV} ${SWITCH}`).click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand-dark')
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

    test('the theme controls have tooltips while collapsed', async ({ page }) => {
        await gotoShell(page)
        await page.locator(`${NAV} ${SWITCH}`).hover()
        await expect(page.getByRole('tooltip')).toHaveText('Dark theme')
        await page.locator(`${NAV} ${THEME_BUTTON}`).hover()
        await expect(page.getByRole('tooltip')).toHaveText('Theme')
    })

    test('the theme menu is fully visible in both rail states', async ({ page }) => {
        await gotoShell(page)
        const menu = page.locator(`${NAV} ${THEME_MENU}`)
        const viewport = page.viewportSize()!
        for (const expanded of [false, true]) {
            if (expanded) {
                await page.locator(TOGGLE).click()
                await expect.poll(() => navWidth(page)).toBe(288)
            }
            await openThemeMenu(page)
            const box = await menu.boundingBox()
            expect(box).not.toBeNull()
            expect(box!.x).toBeGreaterThanOrEqual(0)
            expect(box!.y).toBeGreaterThanOrEqual(0)
            expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width)
            expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height)
            // Each radio's centre must hit the radio itself. A clipping ancestor would return whatever sits behind it.
            const radios = await menu.locator('input.theme-controller').all()
            expect(radios).toHaveLength(themes.length)
            for (const radio of radios) {
                const r = await radio.boundingBox()
                expect(r).not.toBeNull()
                const hit = await page.evaluate(
                    ({ x, y }) => (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('input.theme-controller') !== null,
                    { x: r!.x + r!.width / 2, y: r!.y + r!.height / 2 }
                )
                expect(hit).toBe(true)
            }
            await page.keyboard.press('Escape')
            await expect(menu).toHaveCount(0)
        }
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

    // The instance serves the generated CSS from /uxta/, and it can apply after React's first render. Here the
    // stylesheet response is held until the test releases it, so the rail's first effect runs unstyled, as on the instance.
    test('a deep link stays in view when the stylesheet loads late', async ({ page }) => {
        let release: () => void = () => {}
        const gate = new Promise<void>((resolve) => {
            release = resolve
        })
        await page.route((url) => url.href.includes('generated/tailwind.css'), async (route) => {
            await gate
            await route.continue()
        })
        const slug = componentSlugs().at(-1) ?? ''
        // 'commit', not 'load': the load event waits for the held stylesheet.
        await page.goto(pageUrl(slug), { waitUntil: 'commit' })
        await expect(page.locator(NAV)).toBeAttached()
        await page.waitForTimeout(300)
        expect(await page.locator(NAV).evaluate((el) => getComputedStyle(el).position)).toBe('static')
        release()
        await expect.poll(() => page.locator(NAV).evaluate((el) => getComputedStyle(el).position)).toBe('absolute')

        const inView = () =>
            page.evaluate((slugValue) => {
                const scroller = document.querySelector<HTMLElement>('[data-rail-scroll]')
                const item = document.querySelector<HTMLElement>(`nav a[href="?component=${slugValue}"]`)
                if (!scroller || !item) return false
                const box = scroller.getBoundingClientRect()
                const row = item.getBoundingClientRect()
                return row.top >= box.top && row.bottom <= box.bottom
            }, slug)
        await expect.poll(inView).toBe(true)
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

// A real phone, not a narrowed desktop window: a mobile browser lays a page out about 980px wide unless the page has a
// viewport meta tag, so only device emulation (isMobile) shows whether the phone layout really applies. The device's own
// browser type is dropped because the project runs Chromium.
const { defaultBrowserType: _phoneBrowser, ...IPHONE } = devices['iPhone 13']

test.describe('phone device', () => {
    test.use(IPHONE)

    test('a phone lays the page out at its own width and shows the phone menu', async ({ page }) => {
        await gotoShell(page)
        await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', 'width=device-width, initial-scale=1')
        expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(390)
        await expect(page.locator(NAV)).toBeHidden()
        await expect(page.getByRole('button', { name: 'Expand Menu' })).toBeVisible()
        expect(await page.evaluate(() => window.matchMedia('(width >= 40rem)').matches)).toBe(false)
    })
})

test.describe('phone width', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('the top bar menu opens, lists every page, closes on pick, overlay and Escape', async ({ page }) => {
        await gotoShell(page)
        await expect(page.locator(NAV)).toBeHidden()
        // At phone width the card has no inset: it starts at the top-left corner, and the header strip shares its row with
        // the menu button.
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

    test('phone: the header strip sits beside the menu button and hides the subtitle', async ({ page }) => {
        await gotoShell(page, 'button')
        const expand = await page.getByRole('button', { name: 'Expand Menu' }).boundingBox()
        const icon = await page.locator(`${HEADER} svg`).boundingBox()
        const title = page.locator(`${HEADER} h1`)
        await expect(title).toHaveText('Button')
        await expect(page.locator(`${HEADER} p`)).toBeHidden()
        // The icon starts right of the menu button, and both are centred on the same row.
        expect(icon!.x).toBeGreaterThanOrEqual(expand!.x + expand!.width)
        expect(Math.abs(icon!.y + icon!.height / 2 - (expand!.y + expand!.height / 2))).toBeLessThanOrEqual(1)
        // Nothing of the top bar sits over the right half of the strip, where headerEnd goes.
        const header = await page.locator(HEADER).boundingBox()
        const hit = await page.evaluate(
            ([x, y]) => document.elementFromPoint(x, y)?.closest('header')?.parentElement?.hasAttribute('data-card') ?? false,
            [header!.x + header!.width - 20, header!.y + header!.height / 2],
        )
        expect(hit).toBe(true)
    })

    test('phone: the theme controls sit at the bottom of the menu panel', async ({ page }) => {
        await gotoShell(page, undefined, 'light')
        await page.getByRole('button', { name: 'Expand Menu' }).click()
        const dialog = page.getByRole('dialog', { name: PHONE_PANEL })
        const panel = await dialog.locator('xpath=./div').boundingBox()
        const sw = dialog.locator(SWITCH)
        const menuButton = dialog.locator(THEME_BUTTON)
        await expect(sw).toBeVisible()
        await expect(menuButton).toBeVisible()
        // The page list is the panel's only scrolling part; the controls sit below its bottom edge.
        const list = await dialog.locator('.overflow-y-auto').boundingBox()
        const switchBox = await sw.boundingBox()
        const buttonBox = await menuButton.boundingBox()
        expect(switchBox!.y).toBeGreaterThanOrEqual(list!.y + list!.height)
        expect(buttonBox!.y).toBeGreaterThan(switchBox!.y)
        expect(buttonBox!.y + buttonBox!.height).toBeLessThanOrEqual(panel!.y + panel!.height)

        await sw.click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await pickTheme(page, 'sand', dialog)
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
        await expect(dialog).toBeVisible()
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
