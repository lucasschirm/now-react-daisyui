import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'

// The Data Table variations: pagination, the pinned header, full height and the native table properties.
// See docs/data-table.md and docs/playground.md.

const THEMES = ['light', 'dark', 'sand', 'sand-dark'] as const
const STORAGE_KEY = 'playground-theme'

async function openVariation(page: Page, variation: string): Promise<void> {
    await page.goto(`/?component=data-table&variation=${variation}`)
    await expect(page.locator('[data-playground-variation="data-table/' + variation + '"]')).toBeVisible()
}

function pagination(page: Page): Locator {
    return page.getByRole('navigation', { name: 'Pagination' })
}

function summary(page: Page): Locator {
    return page.locator('[data-table-pagination] > p')
}

function pageButtonNames(page: Page): Promise<string[]> {
    return pagination(page)
        .getByRole('button')
        .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') ?? ''))
        .then((labels) => labels.filter((label) => label.startsWith('Page ')))
}

function firstBodyRowNumber(table: Locator): Locator {
    return table.locator('tbody tr').first().locator('th')
}

test('the pagination summary, page list and buttons follow the current page', async ({ page }) => {
    const errors = collectErrors(page)
    await openVariation(page, 'pagination')
    const table = page.getByRole('table', { name: 'Paginated people' })

    await expect(summary(page)).toHaveText('Showing 1–10 of 120')
    await expect(pagination(page).getByRole('button', { name: 'Previous page' })).toBeDisabled()
    await expect(pagination(page).getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute('aria-current', 'page')
    expect(await pageButtonNames(page)).toEqual(['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 12'])

    await pagination(page).getByRole('button', { name: 'Next page' }).click()
    await expect(summary(page)).toHaveText('Showing 11–20 of 120')
    await expect(firstBodyRowNumber(table)).toHaveText('11')

    await pagination(page).getByRole('button', { name: 'Page 5', exact: true }).click()
    await expect(summary(page)).toHaveText('Showing 41–50 of 120')
    expect(await pageButtonNames(page)).toEqual(['Page 1', 'Page 4', 'Page 5', 'Page 6', 'Page 12'])

    await pagination(page).getByRole('button', { name: 'Page 12', exact: true }).click()
    await expect(summary(page)).toHaveText('Showing 111–120 of 120')
    await expect(pagination(page).getByRole('button', { name: 'Next page' })).toBeDisabled()
    await expect(pagination(page).getByRole('button', { name: 'Previous page' })).toBeEnabled()

    expect(errors).toEqual([])
})

test('the native table properties reach the table element', async ({ page }) => {
    await openVariation(page, 'pagination')
    const table = page.getByRole('table', { name: 'Paginated people' })
    await expect(table).toHaveJSProperty('tagName', 'TABLE')
    await expect(table).toHaveClass(/(^|\s)table(\s|$)/)

    await openVariation(page, 'default')
    await expect(page.locator('[data-table-pagination]')).toHaveCount(0)
    await expect(page.getByRole('table', { name: 'People' })).toHaveClass(/(^|\s)table(\s|$)/)
})

test('the header row of a fixed header stays put while the rows scroll', async ({ page }) => {
    await openVariation(page, 'fixed-header')
    const box = page.locator('[data-table-box]')
    const header = page.getByRole('table', { name: 'People with a fixed header' }).locator('thead th').first()
    const firstRow = page.getByRole('table', { name: 'People with a fixed header' }).locator('tbody tr').first()

    const boxFits = await box.evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(boxFits).toBe(true)

    const headerBefore = await header.boundingBox()
    const rowBefore = await firstRow.boundingBox()
    expect(headerBefore).not.toBeNull()
    expect(rowBefore).not.toBeNull()

    await box.evaluate((element) => {
        element.scrollTop = 200
    })
    await expect(box).toHaveJSProperty('scrollTop', 200)

    const headerAfter = await header.boundingBox()
    const rowAfter = await firstRow.boundingBox()
    expect(Math.abs((headerAfter?.y ?? 0) - (headerBefore?.y ?? 0))).toBeLessThanOrEqual(1)
    expect((rowAfter?.y ?? 0)).toBeLessThan(rowBefore?.y ?? 0)
})

for (const theme of THEMES) {
    test(`the pinned header takes the card background in the ${theme} theme`, async ({ page }) => {
        await page.addInitScript(
            ([key, value]) => window.localStorage.setItem(key, value),
            [STORAGE_KEY, theme] as const,
        )
        await openVariation(page, 'fixed-header')

        const colours = await page.evaluate(() => {
            const frame = document.querySelector('[data-playground-variation="data-table/fixed-header"]')
            const headerRow = document.querySelector('[data-playground-variation="data-table/fixed-header"] thead tr')
            if (!frame || !headerRow) return null
            return {
                frame: getComputedStyle(frame).backgroundColor,
                header: getComputedStyle(headerRow).backgroundColor,
            }
        })
        expect(colours).not.toBeNull()
        expect(colours?.header).toBe(colours?.frame)
    })
}

test('a new page starts at the top of the scrolled box', async ({ page }) => {
    await openVariation(page, 'full-height')
    const box = page.locator('[data-table-box]')
    await box.evaluate((element) => {
        element.scrollTop = 300
    })
    await expect(box).toHaveJSProperty('scrollTop', 300)

    await pagination(page).getByRole('button', { name: 'Next page' }).click()
    await expect(summary(page)).toHaveText('Showing 26–50 of 120')
    await expect(box).toHaveJSProperty('scrollTop', 0)
})

async function expectFullHeightLayout(page: Page, viewportWidth: number): Promise<void> {
    await openVariation(page, 'full-height')
    const box = page.locator('[data-table-box]')
    const wrapper = box.locator('xpath=../..')
    const paginationRow = page.locator('[data-table-pagination]')

    const verticalOverflow = await box.evaluate((element) => element.scrollHeight > element.clientHeight)
    expect(verticalOverflow).toBe(true)
    if (viewportWidth === 390) {
        const horizontalOverflow = await box.evaluate((element) => element.scrollWidth > element.clientWidth)
        expect(horizontalOverflow).toBe(true)
    }

    const wrapperBox = await wrapper.boundingBox()
    const rowBefore = await paginationRow.boundingBox()
    expect(wrapperBox?.height).toBe(384)
    expect(rowBefore).not.toBeNull()
    const wrapperBottom = (wrapperBox?.y ?? 0) + (wrapperBox?.height ?? 0)
    expect((rowBefore?.y ?? 0) + (rowBefore?.height ?? 0)).toBeLessThanOrEqual(wrapperBottom + 1)
    expect(rowBefore?.y ?? 0).toBeGreaterThanOrEqual(wrapperBox?.y ?? 0)

    await box.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    const rowAfter = await paginationRow.boundingBox()
    expect(Math.abs((rowAfter?.y ?? 0) - (rowBefore?.y ?? 0))).toBeLessThanOrEqual(1)

    const documentOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(documentOverflow).toBeLessThanOrEqual(0)
}

test('full height at a desktop width scrolls the rows and keeps the pagination below them', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await expectFullHeightLayout(page, 1280)
})

test('full height at a phone width scrolls the rows both ways and keeps the pagination below them', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await expectFullHeightLayout(page, 390)
})

test('the pinned column demo pins only its first column and its header cells do not overlap when it scrolls', async ({
    page,
}) => {
    const errors = collectErrors(page)
    await openVariation(page, 'table-properties')
    const table = page.getByRole('table', { name: 'Pinned column people' })
    const box = page.locator('[data-table-box]', { has: table })
    const headerCells = table.locator('thead th')
    const firstHeader = headerCells.first()
    const secondHeader = headerCells.nth(1)
    const firstBodyNumber = table.locator('tbody tr').first().locator('th')

    const headerBefore = await firstHeader.boundingBox()
    const secondHeaderBefore = await secondHeader.boundingBox()
    const bodyBefore = await firstBodyNumber.boundingBox()

    await box.evaluate((element) => {
        element.scrollLeft = 200
    })
    await expect.poll(() => box.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)

    const headerAfter = await firstHeader.boundingBox()
    const secondHeaderAfter = await secondHeader.boundingBox()
    const bodyAfter = await firstBodyNumber.boundingBox()
    expect(Math.abs((headerAfter?.x ?? 0) - (headerBefore?.x ?? 0))).toBeLessThanOrEqual(1)
    expect(Math.abs((bodyAfter?.x ?? 0) - (bodyBefore?.x ?? 0))).toBeLessThanOrEqual(1)
    expect((secondHeaderAfter?.x ?? 0) < (secondHeaderBefore?.x ?? 0) - 1).toBe(true)

    const headerRects = await headerCells.evaluateAll((cells) =>
        cells.map((cell) => {
            const rect = cell.getBoundingClientRect()
            return { left: rect.left, right: rect.right }
        }),
    )
    // The first header is sticky and covers the cells scrolled under it, so it is not part of the overlap check.
    const unpinnedRects = headerRects.slice(1)
    const overlaps = unpinnedRects.flatMap((first, index) =>
        unpinnedRects.slice(index + 1).map((second) => Math.min(first.right, second.right) - Math.max(first.left, second.left)),
    )
    expect(overlaps.filter((overlap) => overlap > 1)).toEqual([])

    expect(errors).toEqual([])
})
