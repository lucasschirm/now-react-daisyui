import type { Locator, Page } from '@playwright/test'
import { collectErrors, pageUrl } from './helpers'
import { expect, test } from './themePreference'

// Behaviour that needs a real user: hover (real pointer), dialogs, tabs, toasts, focus and state.

// Moves the real pointer across a locator, one column at a time, and calls back after each move.
async function sweep(page: Page, target: Locator, columns: number, onStep: (column: number) => Promise<void>) {
    await target.scrollIntoViewIfNeeded()
    const box = await target.boundingBox()
    if (!box) throw new Error('target has no bounding box')
    for (let column = 0; column < columns; column++) {
        const x = box.x + (box.width * (column + 0.5)) / columns
        await page.mouse.move(x, box.y + box.height / 2, { steps: 5 })
        await onStep(column)
    }
}

test.describe('hover', () => {
    test('Hover Gallery reveals the hidden items as the pointer moves across it', async ({ page }) => {
        await page.goto(pageUrl('hover-gallery'), { waitUntil: 'networkidle' })
        const galleries = page.locator('figure.hover-gallery')
        const count = await galleries.count()
        expect(count).toBeGreaterThan(0)

        // The gallery has one column per hidden item: the first item shows at rest, and each column reveals the next.
        const visibleIndex = (gallery: Locator) =>
            gallery.evaluate((el) =>
                [...el.children].findIndex(
                    (child) => getComputedStyle(child).opacity === '1' && getComputedStyle(child).display !== 'none'
                )
            )

        for (let g = 0; g < count; g++) {
            const gallery = galleries.nth(g)
            const items = await gallery.evaluate((el) => el.children.length)
            const columns = items - 1

            await page.mouse.move(1, 1)
            await expect.poll(() => visibleIndex(gallery)).toBe(0)

            const shown: number[] = []
            await sweep(page, gallery, columns, async () => {
                await expect.poll(() => visibleIndex(gallery)).toBeGreaterThan(0)
                shown.push(await visibleIndex(gallery))
            })
            expect(shown, `gallery ${g + 1} (${items} items)`).toEqual([...Array(columns).keys()].map((c) => c + 1))

            await page.mouse.move(1, 1)
            await expect.poll(() => visibleIndex(gallery)).toBe(0)
        }
    })

    test('Hover 3D tilts the card toward the pointer', async ({ page }) => {
        await page.goto(pageUrl('hover-3d'), { waitUntil: 'networkidle' })
        const card = page.locator('.hover-3d').first()
        const face = card.locator('figure').first()
        await card.scrollIntoViewIfNeeded()
        const before = await face.evaluate((el) => getComputedStyle(el).transform)

        const box = await card.boundingBox()
        if (!box) throw new Error('card has no bounding box')
        await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.15, { steps: 6 })
        await expect.poll(() => face.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before)
    })
})

test('Modal opens with its button and closes with Escape', async ({ page }) => {
    await page.goto(pageUrl('modal'), { waitUntil: 'networkidle' })
    const dialog = page.locator('dialog.modal').first()
    await expect(dialog).not.toHaveAttribute('open')
    await page.locator('button', { hasText: 'Open modal' }).first().click()
    await expect(dialog).toHaveAttribute('open')
    await expect(dialog.locator('.modal-box')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).not.toHaveAttribute('open')
})

test('Tabs switch the active tab and its panel', async ({ page }) => {
    await page.goto(pageUrl('tabs'), { waitUntil: 'networkidle' })
    const tablist = page.getByRole('tablist').first()
    const reviews = tablist.getByRole('tab', { name: 'Reviews' })
    await reviews.click()
    await expect(reviews).toHaveAttribute('aria-selected', 'true')
    await expect(reviews).toHaveClass(/tab-active/)
    await expect(tablist.getByRole('tab', { name: 'Home' })).not.toHaveClass(/tab-active/)
    await expect(tablist.getByText('Showing the Reviews tab.')).toBeVisible()
})

test('a toast appears and disappears after about three seconds', async ({ page }) => {
    await page.goto(pageUrl('toast'), { waitUntil: 'networkidle' })
    await page.locator('button', { hasText: 'Show toast' }).click()
    const toast = page.locator('.toast .alert').first()
    await expect(toast).toBeVisible()
    await expect(toast).toContainText('Saved at')
    // Gone within the auto-dismiss window plus slack. The component removes it after 3 s.
    await expect(page.locator('.toast')).toHaveCount(0, { timeout: 6000 })
})

test('OTP typing moves focus to the next box', async ({ page }) => {
    await page.goto(pageUrl('otp'), { waitUntil: 'networkidle' })
    const boxes = page.getByLabel(/^Digit \d of 6$/)
    await expect(boxes).toHaveCount(6)
    // daisyUI's otp label covers the input, so the user clicks the label, which focuses the input.
    await page.locator('label.otp').first().click()
    await page.keyboard.type('4')
    await expect(boxes.nth(1)).toBeFocused()
    await page.keyboard.type('2')
    await expect(boxes.nth(2)).toBeFocused()
    await expect(page.getByText('Code: 42 (2 of 6 digits)')).toBeVisible()
})

test('Pagination next and previous change the current page', async ({ page }) => {
    await page.goto(pageUrl('pagination'), { waitUntil: 'networkidle' })
    const group = page.getByRole('group', { name: 'Pagination' }).first()
    const current = group.locator('[aria-current="page"]')
    await expect(current).toHaveText('1')
    await group.getByRole('button', { name: '»' }).click()
    await expect(current).toHaveText('2')
    await group.getByRole('button', { name: '«' }).click()
    await expect(current).toHaveText('1')
})

test('the Theme Controller sand checkbox switches the app theme', async ({ page, themePreference }) => {
    await page.goto(pageUrl('theme-controller'), { waitUntil: 'networkidle' })
    const sand = page.locator('main input.theme-controller.checkbox[value="sand"]')
    await sand.check()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'sand')
    await expect.poll(() => themePreference.theme).toBe('sand')
    await sand.uncheck()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('interactions raise no page errors', async ({ page }) => {
    const errors = collectErrors(page)
    await page.goto(pageUrl('modal'), { waitUntil: 'networkidle' })
    await page.locator('button', { hasText: 'Open modal' }).first().click()
    await page.keyboard.press('Escape')
    expect(errors).toEqual([])
})
