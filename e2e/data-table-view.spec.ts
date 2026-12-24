import type { Locator, Page } from '@playwright/test'
import { pageUrl } from './helpers'
import { expect, test } from './themePreference'

// The Data Table View sample page: every incident in one full-height table, filtered from a drawer. The table changes
// only on "Apply filters"; Escape discards the draft. See docs/showcase-app.md, "Sample pages".

const TOTAL = 14

test.use({ viewport: { width: 1280, height: 900 } })

test.beforeEach(async ({ page }) => {
    await page.goto(pageUrl('data-table-view'), { waitUntil: 'networkidle' })
    await expect(page.locator('main h1')).toHaveText('Data Table View')
})

function rows(page: Page): Locator {
    return page.getByRole('table').locator('tbody tr')
}

function pagination(page: Page): Locator {
    return page.getByRole('navigation', { name: 'Pagination' })
}

function drawer(page: Page): Locator {
    return page.getByRole('complementary', { name: 'Filters', exact: true })
}

function filterButton(page: Page, name = 'Filter'): Locator {
    return page.getByRole('button', { name, exact: true })
}

async function openFilters(page: Page, buttonName = 'Filter'): Promise<void> {
    await filterButton(page, buttonName).click()
    await expect(drawer(page)).toBeVisible()
}

async function setDraft(page: Page, draft: { state?: string; priority?: string; after?: string }): Promise<void> {
    if (draft.state !== undefined) await drawer(page).getByLabel('State', { exact: true }).selectOption(draft.state)
    if (draft.priority !== undefined) await drawer(page).getByLabel('Priority', { exact: true }).selectOption(draft.priority)
    if (draft.after !== undefined) await drawer(page).getByLabel('Opened on or after').fill(draft.after)
}

async function apply(page: Page): Promise<void> {
    await drawer(page).getByRole('button', { name: 'Apply filters', exact: true }).click()
    await expect(drawer(page)).toBeHidden()
}

test('filters apply to the table, a draft is discarded by Escape, and the table returns to page 1', async ({ page }) => {
    await expect(rows(page)).toHaveCount(10)
    await expect(page.getByText(`${TOTAL} of ${TOTAL} incidents`, { exact: true })).toBeVisible()

    await pagination(page).getByRole('button', { name: 'Page 2', exact: true }).click()
    await expect(page.getByText('Showing 11–14 of 14', { exact: true })).toBeVisible()

    await openFilters(page)
    await setDraft(page, { after: '2026-12-10' })
    await apply(page)
    await expect(rows(page)).toHaveCount(10)
    await expect(page.getByText('11 of 14 incidents', { exact: true })).toBeVisible()
    await expect(page.getByText('Showing 1–10 of 11', { exact: true })).toBeVisible()
    await expect(filterButton(page, 'Filter 1 active')).toBeVisible()

    await openFilters(page, 'Filter 1 active')
    await setDraft(page, { state: 'Resolved', priority: '1 - Critical' })
    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    await expect(rows(page)).toHaveCount(10)
    await expect(page.getByText('11 of 14 incidents', { exact: true })).toBeVisible()

    await openFilters(page, 'Filter 1 active')
    await expect(drawer(page).getByLabel('State', { exact: true })).toHaveValue('All')
    await expect(drawer(page).getByLabel('Priority', { exact: true })).toHaveValue('all')
    await page.keyboard.press('Escape')
})

test('the pagination row stays in view and the page card does not scroll', async ({ page }) => {
    const card = page.locator('[data-card]')
    await expect(pagination(page)).toBeInViewport()
    const overflow = await card.evaluate((element) => element.scrollHeight - element.clientHeight)
    expect(overflow).toBeLessThanOrEqual(1)
})

test('a row click opens the record, and Escape closes it', async ({ page }) => {
    await page.getByRole('button', { name: 'INC0010039', exact: true }).click()
    const record = page.getByRole('complementary', { name: 'Laptop will not boot after update', exact: true })
    await expect(record).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(record).toBeHidden()
})
