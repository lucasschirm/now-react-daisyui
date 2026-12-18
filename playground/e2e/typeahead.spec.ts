import { expect, test } from '@playwright/test'

// The lazy Typeahead reads db_image through the Table API. The playground has no instance, so the endpoint is stubbed
// with three names, and the test checks that the field lists the matches and picks one. See docs/playground.md.

const NAMES = ['chart_1.png', 'chart_2.png', 'logo.png']

test('the lazy typeahead lists the stubbed images and picks one', async ({ page }) => {
    await page.route(
        (url) => url.pathname.endsWith('/api/now/table/db_image'),
        async (route) => {
            const query = new URL(route.request().url()).searchParams.get('sysparm_query') ?? ''
            const search = /nameLIKE(.*?)\^/.exec(query)?.[1] ?? ''
            const names = NAMES.filter((name) => name.includes(search.toLowerCase()))
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                headers: { 'X-Total-Count': String(names.length) },
                body: JSON.stringify({ result: names.map((name) => ({ sys_id: `id-${name}`, name })) }),
            })
        }
    )

    await page.goto('/?component=typeahead&variation=lazy-search')
    const input = page.getByRole('combobox', { name: 'Image' })
    await input.click()
    await input.fill('chart')

    // The theme select in the navbar also has options, so the list is found by its listbox.
    const options = page.getByRole('listbox').getByRole('option')
    await expect(options).toHaveCount(2)
    await options.filter({ hasText: 'chart_2.png' }).click()

    await expect(input).toHaveValue('chart_2.png')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(page.locator('ol[aria-label="Request log"]')).toContainText('search "chart"')
})
