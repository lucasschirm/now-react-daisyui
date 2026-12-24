import { expect, test } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'
import { templates } from '../templates'

// The Templates section: whole sample pages at ?template=<slug>. The Dashboard's own behaviour is covered in depth by
// e2e/dashboard.spec.ts (instance suite); here it is checked that the copy is live inside the playground's shell.

const NAV = 'nav[aria-label="Components"]'

test('the home page and the sidebar list every template', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('main').getByRole('heading', { name: 'Templates', exact: true })).toBeVisible()
    await expect(page.locator('main a[href^="?template="]')).toHaveCount(templates.length)
    await expect(page.locator(`${NAV} a[href^="?template="]`)).toHaveCount(templates.length)
})

for (const { slug, name } of templates) {
    test(`${slug} opens from the sidebar as a whole page, without errors`, async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto('/?component=button&variation=sizes')
        const link = page.locator(`${NAV} a[href="?template=${slug}"]`)
        await link.click()
        await expect(page).toHaveURL(new RegExp(`/\\?template=${slug}$`))
        await expect(link).toHaveAttribute('aria-current', 'page')
        await expect(page.locator(`[data-playground-template="${slug}"] h1`)).toHaveText(name)
        // The page itself renders below the header strip.
        await expect(page.locator(`[data-playground-template="${slug}"] > header + *`)).toBeVisible()
        await expect(page).toHaveTitle(`${name} · daisyUI playground`)
        await expect(page.locator('[data-playground-variation]')).toHaveCount(0)
        expect(errors).toEqual([])
    })

    test(`${slug} opens at the top from a scrolled home page`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto('/')
        const link = page.locator(`main a[href="?template=${slug}"]`)
        await link.scrollIntoViewIfNeeded()
        expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
        await link.click()
        await expect(page.locator(`[data-playground-template="${slug}"] h1`)).toBeInViewport()
        expect(await page.evaluate(() => window.scrollY)).toBe(0)
    })

    test(`${slug} does not overflow a phone`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto(`/?template=${slug}`)
        await expect(page.locator(`[data-playground-template="${slug}"]`)).toBeVisible()
        const overflow = await page.evaluate(() => {
            const root = document.scrollingElement
            return root === null ? null : root.scrollWidth - root.clientWidth
        })
        expect(overflow).toBe(0)
    })
}

for (const query of ['?template=nope', '?component=button&template=dashboard']) {
    test(`${query} shows not found, with no current link`, async ({ page }) => {
        await page.goto(`/${query}`)
        await expect(page.locator('[data-playground-not-found]')).toBeVisible()
        await expect(page.locator(`${NAV} [aria-current]`)).toHaveCount(0)
    })
}

test('dashboard: a filter updates the table and the header subtitle', async ({ page }) => {
    await page.goto('/?template=dashboard')
    const subtitle = page.locator('[data-playground-template] > header p')
    await expect(subtitle).toHaveText('Incidents assigned to your groups: 14 of 14 shown')
    await page.getByRole('group', { name: 'Filter by state' }).getByRole('button', { name: /^3\s*New$/ }).click()
    await expect(page.locator('table tbody tr')).toHaveCount(3)
    await expect(subtitle).toHaveText('Incidents assigned to your groups: 3 of 14 shown')
})

test('dashboard: the record and help panels open above the playground shell and close with Escape', async ({ page }) => {
    await page.goto('/?template=dashboard')
    const panels = [
        { opener: 'INC0010039', title: 'Laptop will not boot after update', close: 'Close details' },
        { opener: 'Help for this page', title: 'About this dashboard', close: 'Close help' },
    ]
    for (const { opener, title, close } of panels) {
        const openButton = page.getByRole('button', { name: opener, exact: true })
        const panel = page.getByRole('complementary', { name: title, exact: true })
        await openButton.click()
        await expect(panel).toBeVisible()
        // A trial click fails when another element (the navbar, the sidebar) covers the button.
        await page.getByRole('button', { name: close, exact: true }).click({ trial: true })
        await page.keyboard.press('Escape')
        await expect(panel).toBeHidden()
        await expect(openButton).toBeFocused()
    }
})
