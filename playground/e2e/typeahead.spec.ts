import { expect, test } from '@playwright/test'

// The lazy Typeahead reads db_image through the Table API. The playground has no instance, so the dev and preview
// servers answer that endpoint from playground/mock-api.mjs; these tests run against them with no stub. See docs/playground.md.

const DB_IMAGE_PATH = '/api/now/table/db_image'

function isDbImageResponse(url: string, search: string): boolean {
    const parsed = new URL(url)
    return parsed.pathname === DB_IMAGE_PATH && parsed.searchParams.get('sysparm_query')?.startsWith(search) === true
}

test('the lazy typeahead lists the matching images from the mock and picks one', async ({ page }) => {
    await page.goto('/?component=typeahead&variation=lazy-search')
    const input = page.getByRole('combobox', { name: 'Image' })
    await input.click()
    // The search is typed in upper case: the mock matches names case-insensitively.
    const searched = page.waitForResponse((response) => isDbImageResponse(response.url(), 'nameLIKECHART'))
    await input.fill('CHART')
    const response = await searched
    expect(response.status()).toBe(200)

    const names = ((await response.json()) as { result: { name: string }[] }).result.map((row) => row.name)
    expect(names.length).toBeGreaterThan(0)
    for (const name of names) expect(name.toLowerCase()).toContain('chart')

    // The theme select in the navbar also has options, so the list is found by its listbox.
    const options = page.getByRole('listbox').getByRole('option')
    await expect(options).toHaveText(names)
    await options.first().click()

    await expect(input).toHaveValue(names[0])
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(page.locator('ol[aria-label="Request log"]')).toContainText('search "CHART"')
})

test('scrolling the paged list to the end loads the next page from the mock', async ({ page }) => {
    await page.goto('/?component=typeahead&variation=paged-search')
    const paged = page.locator('#paged-search')
    const input = paged.getByRole('combobox')
    const options = paged.getByRole('listbox').getByRole('option')

    await input.click()
    await expect(options).toHaveCount(20)

    const nextPage = page.waitForResponse((response) => new URL(response.url()).searchParams.get('sysparm_offset') === '20')
    await paged.locator('.dropdown-content').evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    const response = await nextPage
    expect(response.status()).toBe(200)
    expect(Number(await response.headerValue('x-total-count'))).toBeGreaterThan(40)
    await expect(options).toHaveCount(40)
})

test('multiple selection: picks stay in the list, close to badges, and a badge removes with the mouse', async ({ page }) => {
    await page.goto('/?component=typeahead&variation=multiple-selection')
    const input = page.getByRole('combobox', { name: 'Images (multiple)' })
    const options = page.getByRole('listbox').getByRole('option')
    await input.click()
    await expect(options.first()).toBeVisible()

    const first = (await options.nth(0).getAttribute('aria-label')) ?? ''
    const second = (await options.nth(1).getAttribute('aria-label')) ?? ''
    await options.nth(0).click()
    await options.nth(1).click()
    await expect(page.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)

    const removeFirst = page.getByRole('button', { name: `Remove ${first}`, exact: true })
    await expect(removeFirst).toBeVisible()
    await expect(page.getByRole('button', { name: `Remove ${second}`, exact: true })).toBeVisible()
    await removeFirst.click()
    await expect(removeFirst).toHaveCount(0)
    await expect(page.getByRole('button', { name: `Remove ${second}`, exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /^Remove /, exact: false })).toHaveCount(1)
    await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('multiple selection: +N shows every pick so one behind it can be removed', async ({ page }) => {
    await page.goto('/?component=typeahead&variation=multiple-selection')
    const options = page.getByRole('listbox').getByRole('option')
    const removeButtons = page.getByRole('button', { name: /^Remove / })
    await page.getByRole('combobox', { name: 'Images (multiple)' }).click()
    for (const index of [0, 1, 2, 3]) await options.nth(index).click()
    await page.keyboard.press('Escape')
    await expect(removeButtons).toHaveCount(2)

    await page.getByRole('button', { name: '+2, show all selected' }).click()
    await expect(removeButtons).toHaveCount(4)
    await removeButtons.nth(3).click()
    await expect(removeButtons).toHaveCount(3)
    await expect(page.getByRole('listbox')).toHaveCount(0)

    await page.getByRole('button', { name: 'Show less' }).click()
    await expect(page.getByRole('button', { name: '+1, show all selected' })).toBeVisible()
})
