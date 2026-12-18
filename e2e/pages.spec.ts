import { expect, test } from './themePreference'
import { collectErrors, componentSlugs, pageUrl } from './helpers'

// Every component page, at desktop and phone width. One test per page and width, so a failure names the page.

const HOME_TITLE = 'Tailwind CSS + daisyUI showcase'

for (const width of [1280, 375]) {
    test.describe(`at ${width}px`, () => {
        test.use({ viewport: { width, height: 900 } })

        for (const slug of componentSlugs()) {
            test(`${slug} @ ${width}px`, async ({ page }) => {
                const errors = collectErrors(page)
                await page.goto(pageUrl(slug), { waitUntil: 'networkidle' })

                // The page's own heading, not the home page.
                const heading = page.locator('main h1').first()
                await expect(heading).toBeVisible()
                expect(await heading.textContent()).not.toBe(HOME_TITLE)
                // The header title is the only <h1>, and the page's intro is its first card, "About the <name>".
                await expect(page.locator('main h1')).toHaveCount(1)
                await expect(page.locator('main h2').first()).toHaveText(/^About the /)

                // Every page links to its daisyUI documentation.
                await expect(page.locator('main a[href^="https://daisyui.com/components/"]').first()).toBeAttached()

                // The page never scrolls sideways, at either width.
                const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
                expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0)

                // The page card (data-card) is the scroll container of the shell, so it must not scroll sideways either.
                const cardOverflow = await page.locator('[data-card]').evaluate((el) => el.scrollWidth - el.clientWidth)
                expect(cardOverflow, 'horizontal overflow of the page card in px').toBeLessThanOrEqual(0)

                expect(errors).toEqual([])
            })
        }
    })
}
