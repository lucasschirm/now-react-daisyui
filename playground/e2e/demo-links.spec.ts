import { expect, test } from '@playwright/test'

// A link inside a demo keeps the variation in the URL. See playground/shell/DemoLink.tsx and docs/playground.md.

const FRAMES = '[data-playground-variation]'

test.describe('demo links', () => {
    test('a link in a variation keeps the variation parameter', async ({ page }) => {
        await page.goto('/?component=link&variation=default')
        await page.locator('[data-playground-variation="link/default"] [data-playground-variation-content] a').first().click()
        await expect(page).toHaveURL(/[?&]component=link(&|$)/)
        await expect(page).toHaveURL(/[?&]variation=default(&|$)/)
        await expect(page.locator(FRAMES)).toHaveCount(1)
    })

    test('a link in a menu variation keeps the variation parameter', async ({ page }) => {
        await page.goto('/?component=menu&variation=vertical')
        await page.locator('[data-playground-variation="menu/vertical"] [data-playground-variation-content] a').first().click()
        await expect(page).toHaveURL(/[?&]component=menu(&|$)/)
        await expect(page).toHaveURL(/[?&]variation=vertical(&|$)/)
        await expect(page.locator(FRAMES)).toHaveCount(1)
    })
})
