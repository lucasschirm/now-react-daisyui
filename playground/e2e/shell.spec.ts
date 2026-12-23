import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'

// The playground shell: query-string routing, the theme select, the sidebar and the not-found page. See docs/playground.md.

// Component files are named by slug. A capitalised file there (DemoSection.tsx) is a helper copy.
const COMPONENT_SLUGS = readdirSync(path.resolve(__dirname, '..', 'components'))
    .filter((name) => /^[a-z0-9-]+\.tsx$/.test(name))
    .map((name) => name.slice(0, -'.tsx'.length))
    .sort()

const NAV = 'nav[aria-label="Components"]'
const THEME_SELECT = 'select[aria-label="Theme"]'
// Hooks, not text or tags: component pages contain other <h1>s and "Menu" links.
const HEADING = '[data-playground-component-heading]'
const MENU_TOGGLE = '[data-playground-menu-toggle]'
const NOT_FOUND = '[data-playground-not-found]'

// The page's background colour as computed, and as 8-bit sRGB painted on a canvas.
async function bodyBackground(page: Page): Promise<{ css: string; rgb: number[] }> {
    return page.evaluate(() => {
        const css = getComputedStyle(document.body).backgroundColor
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
        context.fillStyle = css
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return { css, rgb: [r, g, b] }
    })
}

// WCAG relative luminance of an 8-bit sRGB colour (0 is black, 1 is white).
function relativeLuminance([r, g, b]: number[]): number {
    const linear = (channel: number) => {
        const value = channel / 255
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

test.describe('shell', () => {
    test('home lists every component', async ({ page }) => {
        await page.goto('/')
        await expect(page.locator('main a[href^="?component="]')).toHaveCount(COMPONENT_SLUGS.length)
    })

    test('the page is in quirks mode', async ({ page }) => {
        await page.goto('/')
        expect(await page.evaluate(() => document.compatMode)).toBe('BackCompat')
    })

    test('the hover rewrite is in the loaded CSS', async ({ page }) => {
        await page.goto('/')
        const css = await page.evaluate(() =>
            [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)).join('\n')
        )
        expect(css).toContain(':where(*):hover')
    })

    test('a playground-only utility is generated', async ({ page }) => {
        // max-h-dvh is used only in playground/shell/Sidebar.tsx. A missing utility computes to 'none'.
        await page.goto('/')
        const maxHeight = await page.locator(NAV).evaluate((el) => getComputedStyle(el).maxHeight)
        expect(maxHeight).not.toBe('none')
    })

    test('an unknown component shows not found', async ({ page }) => {
        await page.goto('/?component=nope')
        await expect(page.locator(NOT_FOUND)).toBeVisible()
    })

    test('an unknown variation shows not found', async ({ page }) => {
        await page.goto('/?component=button&variation=nope')
        await expect(page.locator(NOT_FOUND)).toBeVisible()
    })

    test('theme switch sets data-theme and survives reload', async ({ page }) => {
        await page.goto('/?component=button')
        await page.locator(THEME_SELECT).selectOption('sand')
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
        await page.reload()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
        await page.locator(THEME_SELECT).selectOption('system')
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
    })

    test('system theme follows a dark OS', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'dark' })
        await page.goto('/?component=button')
        await page.locator(THEME_SELECT).selectOption('system')
        await expect(page.locator('html')).not.toHaveAttribute('data-theme')
        const { css, rgb } = await bodyBackground(page)
        // A transparent body would paint black and pass the luminance test, so it is ruled out first.
        expect(css).not.toBe('rgba(0, 0, 0, 0)')
        expect(relativeLuminance(rgb)).toBeLessThan(0.2)
    })

    test('sidebar link navigates without a reload', async ({ page }) => {
        await page.goto('/')
        await page.evaluate(() => {
            ;(window as Window & { playgroundMarker?: string }).playgroundMarker = 'kept'
        })
        await page.locator(`${NAV} a[href="?component=button"]`).click()
        await expect(page).toHaveURL(/\?component=button$/)
        await expect(page.locator(HEADING)).toHaveText('Button')
        const marker = await page.evaluate(() => (window as Window & { playgroundMarker?: string }).playgroundMarker)
        expect(marker).toBe('kept')
    })

    test('on a phone, picking a component closes the drawer', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto('/')
        const drawer = page.locator('input.drawer-toggle')
        await page.locator(MENU_TOGGLE).click()
        await expect(drawer).toBeChecked()
        await page.locator(`${NAV} a[href="?component=button"]`).click()
        await expect(page).toHaveURL(/\?component=button$/)
        await expect(drawer).not.toBeChecked()
    })

    test('on a phone, the Menu button opens the drawer from the keyboard and Escape closes it', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto('/')
        const menu = page.locator(MENU_TOGGLE)
        const drawer = page.locator('input.drawer-toggle')
        // goto() can resolve before React's first render, and a Tab pressed then focuses nothing.
        await expect(menu).toBeVisible()
        // The drawer's checkbox is hidden from the tab order, so the first Tab lands on the Menu button.
        await page.keyboard.press('Tab')
        await expect(menu).toBeFocused()
        await expect(menu).toHaveAttribute('aria-expanded', 'false')
        await page.keyboard.press('Enter')
        await expect(drawer).toBeChecked()
        await expect(menu).toHaveAttribute('aria-expanded', 'true')
        // Focus follows the drawer's opening transition, so it is polled, not read once.
        await expect
            .poll(() => page.evaluate(() => document.activeElement?.closest('nav[aria-label="Components"]') !== null))
            .toBe(true)
        await page.keyboard.press('Escape')
        await expect(drawer).not.toBeChecked()
        await expect(menu).toHaveAttribute('aria-expanded', 'false')
        await expect(menu).toBeFocused()
    })

    test('the shell loads without errors', async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto('/?component=button')
        await expect(page.locator(HEADING)).toHaveText('Button')
        expect(errors).toEqual([])
    })
})
