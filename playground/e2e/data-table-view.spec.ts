import type { Locator, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'

// The Data Table View template: every incident in one full-height table, filtered from a drawer. The drawer edits a
// draft, and the table changes only on "Apply filters". See docs/data-table.md and docs/playground.md.

const URL = '/?template=data-table-view'
const TOTAL = 14

type Draft = { state?: string; priority?: string; after?: string }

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

function assignee(page: Page): Locator {
    return drawer(page).getByRole('combobox', { name: 'Assigned to', exact: true })
}

async function openFilters(page: Page, buttonName = 'Filter'): Promise<void> {
    await filterButton(page, buttonName).click()
    await expect(drawer(page)).toBeVisible()
}

function closeFilters(page: Page): Locator {
    return drawer(page).getByRole('button', { name: 'Close filters', exact: true })
}

async function setDraft(page: Page, draft: Draft): Promise<void> {
    const panel = drawer(page)
    if (draft.state !== undefined) await panel.getByLabel('State', { exact: true }).selectOption(draft.state)
    if (draft.priority !== undefined) await panel.getByLabel('Priority', { exact: true }).selectOption(draft.priority)
    if (draft.after !== undefined) await panel.getByLabel('Opened on or after').fill(draft.after)
}

// Picks a name from the "Assigned to" list with the keyboard: type, move down, Enter.
async function pickAssignee(page: Page, typed: string, name: string): Promise<void> {
    await assignee(page).focus()
    await assignee(page).pressSequentially(typed)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(assignee(page)).toHaveValue(name)
}

async function apply(page: Page): Promise<void> {
    await drawer(page).getByRole('button', { name: 'Apply filters', exact: true }).click()
    await expect(drawer(page)).toBeHidden()
}

async function expectMatching(page: Page, matching: number): Promise<void> {
    await expect(page.getByText(`${matching} of ${TOTAL} incidents`, { exact: true })).toBeVisible()
}

// Focus moves to "Close filters" when the drawer opens, with reduced motion and with motion allowed.
test('opening the filters with reduced motion moves focus to "Close filters"', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(URL)
    await openFilters(page)
    await expect(closeFilters(page)).toBeFocused()
})

test('opening the filters with motion allowed moves focus to "Close filters"', async ({ page }) => {
    await page.goto(URL)
    await openFilters(page)
    await expect(closeFilters(page)).toBeFocused()
})

// The user may focus "Assigned to" while the drawer is still animating open. DetailDrawer's deferred focus must not take
// that focus away once the animations end.
test('focus typed into "Assigned to" during the open animation is kept after it finishes', async ({ page }) => {
    await page.goto(URL)
    await openFilters(page)
    await assignee(page).focus()
    const running = await drawer(page).evaluate(async (aside) => {
        const side = aside.closest('.drawer-side')
        if (!(side instanceof HTMLElement)) throw new Error('no drawer-side')
        const animations = side.getAnimations()
        await Promise.all(animations.map((animation) => animation.finished))
        return animations.length
    })
    expect(running).toBeGreaterThan(0)
    await expect(assignee(page)).toBeFocused()
})

test.describe('filters and paging', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(URL)
    })

    test('starts with the first 10 of 14 incidents, and the filter button has no count', async ({ page }) => {
        const errors = collectErrors(page)
        await expect(rows(page)).toHaveCount(10)
        await expect(page.getByText('Showing 1–10 of 14', { exact: true })).toBeVisible()
        await expectMatching(page, TOTAL)
        await expect(filterButton(page)).toBeVisible()
        expect(errors).toEqual([])
    })

    test('a draft changes nothing until Apply; Apply updates the table, closes the drawer and counts two filters', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { state: 'New', priority: '2 - High' })
        await expect(rows(page)).toHaveCount(10)
        await expectMatching(page, TOTAL)

        await apply(page)
        await expect(rows(page)).toHaveCount(1)
        await expect(rows(page).first().getByRole('button')).toHaveText('INC0010035')
        await expectMatching(page, 1)
        await expect(filterButton(page, 'Filter 2 active')).toBeFocused()

        await openFilters(page, 'Filter 2 active')
        await expect(drawer(page).getByLabel('State', { exact: true })).toHaveValue('New')
        await expect(drawer(page).getByLabel('Priority', { exact: true })).toHaveValue('2')
    })

    test('the State filter narrows the table', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { state: 'In progress' })
        await apply(page)
        await expect(rows(page)).toHaveCount(5)
        await expectMatching(page, 5)
        await expect(filterButton(page, 'Filter 1 active')).toBeVisible()
    })

    test('the Priority filter narrows the table', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { priority: '1 - Critical' })
        await apply(page)
        await expect(rows(page)).toHaveCount(2)
        await expectMatching(page, 2)
    })

    test('the Opened on or after filter narrows the table', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { after: '2026-12-13' })
        await apply(page)
        await expect(rows(page)).toHaveCount(6)
        await expectMatching(page, 6)
    })

    test('the Assigned to filter, picked from the list with the keyboard, narrows the table', async ({ page }) => {
        await openFilters(page)
        await pickAssignee(page, 'pri', 'Priya Nair')
        await apply(page)
        await expect(rows(page)).toHaveCount(3)
        await expectMatching(page, 3)
    })

    test('Clear all empties the draft, and the table changes only on Apply', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { state: 'In progress', priority: '2 - High', after: '2026-12-09' })
        await pickAssignee(page, 'pri', 'Priya Nair')

        await drawer(page).getByRole('button', { name: 'Clear all', exact: true }).click()
        await expect(drawer(page).getByLabel('State', { exact: true })).toHaveValue('All')
        await expect(drawer(page).getByLabel('Priority', { exact: true })).toHaveValue('all')
        await expect(drawer(page).getByLabel('Opened on or after')).toHaveValue('')
        await expect(assignee(page)).toHaveValue('')
        await expect(rows(page)).toHaveCount(10)
        await expectMatching(page, TOTAL)

        await apply(page)
        await expect(rows(page)).toHaveCount(10)
        await expectMatching(page, TOTAL)
        await expect(filterButton(page)).toBeVisible()
    })

    const dismissals: { how: string; dismiss: (page: Page) => Promise<void> }[] = [
        {
            how: 'the Close button',
            dismiss: (page) => closeFilters(page).click(),
        },
        { how: 'Escape', dismiss: (page) => page.keyboard.press('Escape') },
        {
            how: 'a click on the overlay',
            dismiss: (page) => page.getByLabel('Close panel').click({ position: { x: 20, y: 200 } }),
        },
    ]
    for (const { how, dismiss } of dismissals) {
        test(`a draft is discarded by ${how}: the table keeps the applied filter, and reopening shows it`, async ({ page }) => {
            await openFilters(page)
            await setDraft(page, { state: 'Resolved' })
            await apply(page)
            await expect(rows(page)).toHaveCount(4)
            await expectMatching(page, 4)

            await openFilters(page, 'Filter 1 active')
            await setDraft(page, { state: 'New', priority: '2 - High' })
            await dismiss(page)
            await expect(drawer(page)).toBeHidden()
            await expect(rows(page)).toHaveCount(4)
            await expectMatching(page, 4)
            await expect(filterButton(page, 'Filter 1 active')).toBeFocused()

            await openFilters(page, 'Filter 1 active')
            await expect(drawer(page).getByLabel('State', { exact: true })).toHaveValue('Resolved')
            await expect(drawer(page).getByLabel('Priority', { exact: true })).toHaveValue('all')
        })
    }

    test('with the Assigned to list open, Escape closes only the list, and a second Escape closes the drawer', async ({ page }) => {
        await openFilters(page)
        await assignee(page).focus()
        const listbox = page.getByRole('listbox', { name: 'Matching people' })
        await expect(listbox).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(listbox).toBeHidden()
        await expect(drawer(page)).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(drawer(page)).toBeHidden()
        await expect(filterButton(page)).toBeFocused()
    })

    test('with text in "Assigned to", the first Escape closes the list, the second clears the text, and the third closes the drawer', async ({ page }) => {
        await openFilters(page)
        await assignee(page).focus()
        await assignee(page).pressSequentially('pri')
        const listbox = page.getByRole('listbox', { name: 'Matching people' })
        await expect(listbox).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(listbox).toBeHidden()
        await expect(drawer(page)).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(assignee(page)).toHaveValue('')
        await expect(drawer(page)).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(drawer(page)).toBeHidden()
    })

    test('a new filter or a new sort starts again at page 1', async ({ page }) => {
        await pagination(page).getByRole('button', { name: 'Page 2', exact: true }).click()
        await expect(page.getByText('Showing 11–14 of 14', { exact: true })).toBeVisible()

        // Opened on or after 2026-12-10 keeps 11 incidents, so page 2 exists after the filter and the reset is visible.
        await openFilters(page)
        await setDraft(page, { after: '2026-12-10' })
        await apply(page)
        await expect(rows(page)).toHaveCount(10)
        await expect(page.getByText('Showing 1–10 of 11', { exact: true })).toBeVisible()

        await pagination(page).getByRole('button', { name: 'Page 2', exact: true }).click()
        await expect(page.getByText('Showing 11–11 of 11', { exact: true })).toBeVisible()
        await expect(rows(page)).toHaveCount(1)

        await page.getByRole('button', { name: 'Number', exact: true }).click()
        await expect(page.getByText('Showing 1–10 of 11', { exact: true })).toBeVisible()
        await expect(rows(page)).toHaveCount(10)
    })

    test('filters that match nothing show the empty message and no pagination, and Clear filters restores the list', async ({ page }) => {
        await openFilters(page)
        await setDraft(page, { state: 'New', priority: '1 - Critical' })
        await apply(page)

        await expect(page.getByText('No incidents match these filters')).toBeVisible()
        await expect(rows(page)).toHaveCount(0)
        await expect(pagination(page)).toHaveCount(0)
        await expectMatching(page, 0)

        await page.getByRole('region', { name: 'Incidents', exact: true }).getByRole('button', { name: 'Clear filters', exact: true }).click()
        await expect(rows(page)).toHaveCount(10)
        await expectMatching(page, TOTAL)
    })

    test('a row click opens the record panel, and Escape closes it and returns focus to the number', async ({ page }) => {
        const number = page.getByRole('button', { name: 'INC0010039', exact: true })
        await number.click()
        const record = page.getByRole('complementary', { name: 'Laptop will not boot after update', exact: true })
        await expect(record).toBeVisible()

        await page.keyboard.press('Escape')
        await expect(record).toBeHidden()
        await expect(number).toBeFocused()
    })
})

for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
]) {
    test(`at ${viewport.width}x${viewport.height} the card fills the screen, the pagination row is in view, and the document does not scroll`, async ({ page }) => {
        await page.setViewportSize(viewport)
        await page.goto(URL)
        await expect(pagination(page)).toBeVisible()

        const paginationBox = await pagination(page).boundingBox()
        expect((paginationBox?.y ?? 0) + (paginationBox?.height ?? 0)).toBeLessThanOrEqual(viewport.height)

        const documentScroll = await page.evaluate(() => {
            const root = document.documentElement
            return { vertical: root.scrollHeight - root.clientHeight, horizontal: root.scrollWidth - root.clientWidth }
        })
        expect(documentScroll.vertical).toBeLessThanOrEqual(0)
        expect(documentScroll.horizontal).toBeLessThanOrEqual(0)

        const cardBox = await page.getByRole('region', { name: 'Incidents', exact: true }).boundingBox()
        expect(Math.abs(viewport.height - ((cardBox?.y ?? 0) + (cardBox?.height ?? 0)))).toBeLessThanOrEqual(40)
    })
}

test('on a short screen the rows scroll and the header and pagination rows stay put', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 })
    await page.goto(URL)
    const box = page.locator('[data-table-box]')
    await expect.poll(() => box.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true)

    const header = page.getByRole('columnheader', { name: 'Number', exact: true })
    const headerBefore = await header.boundingBox()
    const paginationBefore = await pagination(page).boundingBox()

    await box.evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
    await expect.poll(() => box.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)

    const headerAfter = await header.boundingBox()
    const paginationAfter = await pagination(page).boundingBox()
    expect(Math.abs((headerAfter?.y ?? 0) - (headerBefore?.y ?? 0))).toBeLessThanOrEqual(1)
    expect(Math.abs((paginationAfter?.y ?? 0) - (paginationBefore?.y ?? 0))).toBeLessThanOrEqual(1)
})

// The Dashboard's record panel uses the same DetailDrawer, so it gets the same focus rules with motion allowed.
test('dashboard: with motion allowed, a record opens with focus on "Close details", and Escape returns focus to the number', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/?template=dashboard')
    const number = page.getByRole('button', { name: 'INC0010039', exact: true })
    await number.click()
    await expect(page.getByRole('complementary', { name: 'Laptop will not boot after update', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Close details', exact: true })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(number).toBeFocused()
})
