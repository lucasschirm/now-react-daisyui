import type { Locator, Page } from '@playwright/test'
import { pageUrl } from './helpers'
import { expect, test } from './themePreference'

// The Data Table on the showcase page: pagination, the pinned header and full height, in their DemoSections. See docs/data-table.md.

test.use({ viewport: { width: 1280, height: 900 } })

test.beforeEach(async ({ page }) => {
    await page.goto(pageUrl('data-table'), { waitUntil: 'networkidle' })
})

// The DemoSection is the section element whose heading has this title.
function demoSection(page: Page, title: string): Locator {
    return page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) })
}

function pagination(section: Locator): Locator {
    return section.getByRole('navigation', { name: 'Pagination' })
}

function summary(section: Locator): Locator {
    return section.locator('[data-table-pagination] > p')
}

test('pagination changes the page and disables the ends', async ({ page }) => {
    const section = demoSection(page, 'Pagination')
    await section.scrollIntoViewIfNeeded()
    const table = section.getByRole('table', { name: 'Paginated people' })

    await expect(summary(section)).toHaveText('Showing 1–10 of 120')
    await expect(pagination(section).getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await expect(table.locator('tbody tr').first().locator('th')).toHaveText('1')

    await pagination(section).getByRole('button', { name: 'Next page' }).click()
    await expect(summary(section)).toHaveText('Showing 11–20 of 120')
    await expect(table.locator('tbody tr').first().locator('th')).toHaveText('11')

    await pagination(section).getByRole('button', { name: 'Page 12', exact: true }).click()
    await expect(summary(section)).toHaveText('Showing 111–120 of 120')
    await expect(pagination(section).getByRole('button', { name: 'Next page' })).toBeDisabled()
    await expect(pagination(section).getByRole('button', { name: 'Previous page' })).toBeEnabled()
})

test('the header of a fixed header stays in place while the rows scroll', async ({ page }) => {
    const section = demoSection(page, 'Fixed header')
    await section.scrollIntoViewIfNeeded()
    const box = section.locator('[data-table-box]')
    const table = section.getByRole('table', { name: 'People with a fixed header' })
    const header = table.locator('thead th').first()
    const firstRow = table.locator('tbody tr').first()

    const headerBefore = await header.boundingBox()
    const rowBefore = await firstRow.boundingBox()
    await box.evaluate((element) => {
        element.scrollTop = 200
    })
    await expect(box).toHaveJSProperty('scrollTop', 200)

    const headerAfter = await header.boundingBox()
    const rowAfter = await firstRow.boundingBox()
    expect(Math.abs((headerAfter?.y ?? 0) - (headerBefore?.y ?? 0))).toBeLessThanOrEqual(1)
    expect(rowAfter?.y ?? 0).toBeLessThan(rowBefore?.y ?? 0)
})

test('the pagination of a full-height table stays in view when the rows scroll', async ({ page }) => {
    const section = demoSection(page, 'Full height')
    await section.scrollIntoViewIfNeeded()
    const box = section.locator('[data-table-box]')
    const paginationRow = section.locator('[data-table-pagination]')

    await box.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect(paginationRow).toBeInViewport()
})
