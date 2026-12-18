import type { Locator, Page } from '@playwright/test'
import { themes } from '../src/client/themes'
import { pageUrl } from './helpers'
import { installRenderCounter, renderCount, resetRenderCount } from './renderCounter'
import { expect, test } from './themePreference'

// The Dashboard sample page: score cards, filters, sorting, selection and the two drawers. See docs/showcase-app.md, "Sample pages".

const TOTAL = 14

test.use({ viewport: { width: 1280, height: 900 } })

test.beforeEach(async ({ page }) => {
    await page.goto(pageUrl('dashboard'), { waitUntil: 'networkidle' })
    await expect(page.locator('main h1')).toHaveText('Dashboard')
})

function rows(page: Page): Locator {
    return page.getByRole('table').locator('tbody tr')
}

function stateBadge(page: Page, count: number, state: string): Locator {
    return page.getByRole('group', { name: 'Filter by state' }).getByRole('button', { name: new RegExp(`^${count}\\s*${state}$`) })
}

// The drawer is the complementary landmark named by its heading.
function drawer(page: Page, title: string): Locator {
    return page.getByRole('complementary', { name: title, exact: true })
}

function priorityTrigger(page: Page): Locator {
    return page.getByRole('button', { name: /^Priority / })
}

function numberButton(page: Page, number: string): Locator {
    return page.getByRole('button', { name: number, exact: true })
}

test('score cards show their counts, with two progress bars', async ({ page }) => {
    const cards = page.locator('main article')
    await expect(cards).toHaveCount(4)

    const expected: [string, string][] = [
        ['Open incidents', '10'],
        ['Critical', '1'],
        ['Resolved within SLA', '75%'],
        ['Weekly target', '4 / 6'],
    ]
    for (const [title, value] of expected) {
        const card = page.locator('main article', { has: page.getByRole('heading', { name: title, exact: true }) })
        await expect(card.getByText(value, { exact: true })).toBeVisible()
    }

    await expect(page.getByRole('progressbar', { name: 'Resolved within SLA progress' })).toHaveAttribute('value', '75')
    await expect(page.getByRole('progressbar', { name: 'Weekly target progress' })).toHaveAttribute('value', '67')
})

test('state badges filter the list', async ({ page }) => {
    const all = stateBadge(page, TOTAL, 'All')
    const newBadge = stateBadge(page, 3, 'New')
    await expect(all).toHaveAttribute('aria-pressed', 'true')
    await expect(rows(page)).toHaveCount(TOTAL)

    await newBadge.click()
    await expect(newBadge).toHaveAttribute('aria-pressed', 'true')
    await expect(rows(page)).toHaveCount(3)
    await expect(page.getByText('Showing 3 of 14')).toBeVisible()

    await all.click()
    await expect(rows(page)).toHaveCount(TOTAL)
    await expect(page.getByText('Showing 14 of 14')).toBeVisible()
})

test('priority dropdown filters the list, and Escape closes it and returns focus', async ({ page }) => {
    await page.getByRole('button', { name: 'Priority All priorities', exact: true }).click()
    await page.getByRole('menuitemradio', { name: '1 - Critical', exact: true }).click()
    await expect(rows(page)).toHaveCount(2)

    const trigger = priorityTrigger(page)
    await trigger.click()
    const menu = page.getByRole('menu', { name: 'Priority' })
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
})

test('opened-on-or-after date filters the list', async ({ page }) => {
    await page.getByLabel('Opened on or after').fill('2026-12-13')
    await expect(rows(page)).toHaveCount(6)
})

test('assignee typeahead is a listbox dropdown: type, pick with the keyboard, show all, Escape', async ({ page }) => {
    const input = page.getByRole('combobox', { name: 'Assigned to' })
    const listbox = page.getByRole('listbox', { name: 'Matching people' })
    const options = listbox.getByRole('option')

    await input.focus()
    await expect(listbox).toBeVisible()
    await expect(options).toHaveCount(5)
    await expect(input).toHaveAttribute('aria-expanded', 'true')

    await input.pressSequentially('na')
    await expect(options).toHaveCount(3)
    await expect(options).toHaveText(['Aiko Tanaka', 'Lena Fischer', 'Priya Nair'])

    await input.clear()
    await input.pressSequentially('pr')
    await expect(options).toHaveCount(1)
    await expect(options).toHaveText('Priya Nair')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('Priya Nair')
    await expect(listbox).toBeHidden()
    await expect(rows(page)).toHaveCount(3)

    await page.getByRole('button', { name: 'Show people', exact: true }).click()
    await expect(options).toHaveCount(5)
    await expect(listbox.getByRole('option', { name: 'Priya Nair', exact: true })).toHaveAttribute('aria-selected', 'true')

    await page.keyboard.press('Escape')
    await expect(listbox).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(input).toHaveValue('')
    await expect(rows(page)).toHaveCount(TOTAL)
})

test('moving the active assignee option re-renders only the rows that change', async ({ page }) => {
    await installRenderCounter(page)
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.locator('#app-loader')).toHaveCount(0)
    await page.getByRole('combobox', { name: 'Assigned to' }).focus()
    await expect(page.getByRole('listbox', { name: 'Matching people' }).getByRole('option')).toHaveCount(5)
    await resetRenderCount(page)
    // -1 → 0: one row changes.
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => renderCount(page, 'TypeaheadOption')).toBe(1)
    // 0 → 1: two rows change.
    await page.keyboard.press('ArrowDown')
    await expect.poll(() => renderCount(page, 'TypeaheadOption')).toBe(3)
})

for (const theme of themes) {
    test(`the keyboard-active assignee option uses the menu hover colour in ${theme}`, async ({ page, themePreference }) => {
        // The menu fades its item colours in only when motion is allowed; reduced motion lets the test read the final colours.
        await page.emulateMedia({ reducedMotion: 'reduce' })
        themePreference.theme = theme
        await page.reload({ waitUntil: 'networkidle' })
        await expect(page.locator('#app-loader')).toHaveCount(0)
        const input = page.getByRole('combobox', { name: 'Assigned to' })
        const items = page.getByRole('listbox', { name: 'Matching people' }).locator('li > span')
        const background = (index: number) => items.nth(index).evaluate((item) => getComputedStyle(item).backgroundColor)

        await input.focus()
        await page.keyboard.press('ArrowDown')
        await expect(items.first()).toHaveClass(/\bmenu-focus\b/)
        await items.nth(1).hover()
        const active = await background(0)
        expect(active).not.toMatch(/\/ 0\)$|rgba\(0, 0, 0, 0\)/)
        expect(await background(1)).toBe(active)
    })
}

test('the Priority trigger and the date field share the input surface in sand', async ({ page, themePreference }) => {
    themePreference.theme = 'sand'
    await page.reload({ waitUntil: 'networkidle' })
    const trigger = priorityTrigger(page)
    const date = page.getByLabel('Opened on or after')
    await expect(trigger).toHaveClass(/\binput\b/)

    const surface = (locator: Locator) =>
        locator.evaluate((el) => {
            const style = getComputedStyle(el)
            return { background: style.backgroundColor, border: style.borderColor }
        })
    await expect.poll(async () => JSON.stringify(await surface(trigger))).toBe(JSON.stringify(await surface(date)))
})

test('sorting cycles ascending, descending and off; a column that cannot sort has no button', async ({ page }) => {
    const priority = page.getByRole('columnheader', { name: 'Priority', exact: true })
    const priorityButton = priority.getByRole('button')
    await expect(priority).toHaveAttribute('aria-sort', 'none')

    await priorityButton.click()
    await expect(priority).toHaveAttribute('aria-sort', 'ascending')
    await expect(rows(page).first().getByRole('cell').nth(2)).toHaveText('1 - Critical')

    await priorityButton.click()
    await expect(priority).toHaveAttribute('aria-sort', 'descending')
    await expect(rows(page).first().getByRole('cell').nth(2)).toHaveText('4 - Low')

    await priorityButton.click()
    await expect(priority).toHaveAttribute('aria-sort', 'none')

    const shortDescription = page.getByRole('columnheader', { name: 'Short description', exact: true })
    await expect(shortDescription).not.toHaveAttribute('aria-sort')
    await expect(shortDescription.getByRole('button')).toHaveCount(0)
})

test('Sortable columns switches a header off and on again', async ({ page }) => {
    await page.getByRole('button', { name: 'Sortable columns', exact: true }).click()
    const priorityToggle = page.getByRole('checkbox', { name: 'Priority', exact: true })
    const priority = page.getByRole('columnheader', { name: 'Priority', exact: true })

    await priorityToggle.uncheck()
    await expect(priority).not.toHaveAttribute('aria-sort')
    await expect(priority.getByRole('button')).toHaveCount(0)

    await priorityToggle.check()
    await expect(priority).toHaveAttribute('aria-sort', 'none')
    await expect(priority.getByRole('button')).toBeVisible()
})

test('zebra rows, and a row click selects the incident and opens its record', async ({ page }) => {
    await expect(page.getByRole('table')).toHaveClass(/table-zebra/)

    await numberButton(page, 'INC0010039').click()
    const selectedRow = page.locator('table tbody tr', { has: numberButton(page, 'INC0010039') })
    await expect(selectedRow).toHaveAttribute('data-selected', 'true')

    const record = drawer(page, 'Laptop will not boot after update')
    await expect(record.getByRole('heading', { name: 'Laptop will not boot after update', level: 2 })).toBeVisible()
    await expect(record.getByText('35% used')).toBeVisible()
})

test('the record drawer closes with Escape, Close details and the overlay', async ({ page }) => {
    const selectedRow = page.locator('table tbody tr', { has: numberButton(page, 'INC0010039') })
    const heading = page.getByRole('heading', { name: 'Laptop will not boot after update', level: 2 })

    await numberButton(page, 'INC0010039').click()
    await expect(heading).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(heading).toBeHidden()
    await expect(numberButton(page, 'INC0010039')).toBeFocused()
    await expect(selectedRow).toHaveAttribute('data-selected', 'true')

    await numberButton(page, 'INC0010039').click()
    await expect(heading).toBeVisible()
    await page.getByRole('button', { name: 'Close details', exact: true }).click()
    await expect(heading).toBeHidden()
    await expect(selectedRow).toHaveAttribute('data-selected', 'true')

    await numberButton(page, 'INC0010039').click()
    await expect(heading).toBeVisible()
    await page.getByLabel('Close panel').click()
    await expect(heading).toBeHidden()
    await expect(selectedRow).toHaveAttribute('data-selected', 'true')
})

test('help drawer opens from the page and from a card, and its other topics switch the topic', async ({ page }) => {
    await page.getByRole('button', { name: 'Help for this page', exact: true }).click()
    const pageHelp = drawer(page, 'About this dashboard')
    await expect(pageHelp.getByRole('heading', { name: 'About this dashboard', level: 2 })).toBeVisible()
    await pageHelp.getByRole('button', { name: 'Close help', exact: true }).click()
    await expect(pageHelp).toBeHidden()

    await page.getByRole('button', { name: 'About Weekly target', exact: true }).click()
    const targetHelp = drawer(page, 'Weekly target')
    await expect(targetHelp.getByRole('heading', { name: 'Weekly target', level: 2 })).toBeVisible()
    await targetHelp.getByRole('button', { name: 'Critical', exact: true }).click()
    const criticalHelp = drawer(page, 'Critical incidents')
    await expect(criticalHelp.getByRole('heading', { name: 'Critical incidents', level: 2 })).toBeVisible()
    await expect(criticalHelp.getByRole('heading', { name: 'Critical incidents', level: 2 })).toBeFocused()
})

test('a filter with no matches shows the empty state, and its button restores the list', async ({ page }) => {
    await stateBadge(page, 4, 'Resolved').click()
    await priorityTrigger(page).click()
    await page.getByRole('menuitemradio', { name: '2 - High', exact: true }).click()

    await expect(page.getByText('No incidents match these filters')).toBeVisible()
    await expect(rows(page)).toHaveCount(0)

    await page
        .getByRole('region', { name: 'Incidents', exact: true })
        .getByRole('button', { name: 'Clear filters', exact: true })
        .click()
    await expect(rows(page)).toHaveCount(TOTAL)
})

test('the header subtitle follows the filters, and the override is gone on the next page', async ({ page }) => {
    const subtitle = page.locator('[data-card] > header p')
    await expect(subtitle).toHaveText(`Incidents assigned to your groups: ${TOTAL} of ${TOTAL} shown`)
    await stateBadge(page, 3, 'New').click()
    await expect(subtitle).toHaveText(`Incidents assigned to your groups: 3 of ${TOTAL} shown`)
    await expect(page).toHaveTitle(/^Dashboard · /)

    await page.locator('nav[aria-label="Sidebar Navigation"] a[href="?component=button"]').click()
    await expect(page.locator('[data-card] > header h1')).toHaveText('Button')
    await expect(subtitle).toHaveText('A button in a color, style, size or shape')
    // Back on the Dashboard the override returns with the page's fresh state.
    await page.goBack()
    await expect(subtitle).toHaveText(`Incidents assigned to your groups: ${TOTAL} of ${TOTAL} shown`)
})

// "4 - Low" is badge-neutral badge-soft: neutral text on 8% neutral over base-100. daisyUI's stock dark theme had a
// near-black neutral, so the text could not be read (docs/sand-theme.md, "Neutral in the dark themes").
for (const theme of themes) {
    test(`the Low priority badge is readable in ${theme}`, async ({ page, themePreference }) => {
        themePreference.theme = theme
        await page.reload({ waitUntil: 'networkidle' })
        await expect(page.locator('#app-loader')).toHaveCount(0)
        const badge = page.locator('.badge-neutral.badge-soft').first()
        await expect(badge).toHaveText('4 - Low')
        const contrast = await badge.evaluate((el) => {
            const toRgb = (colour: string) => {
                const context = document.createElement('canvas').getContext('2d')
                if (context === null) throw new Error('no 2d canvas')
                context.fillStyle = colour
                context.fillRect(0, 0, 1, 1)
                return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
            }
            const luminance = (rgb: number[]) => {
                const [r, g, b] = rgb.map((channel) => {
                    const value = channel / 255
                    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
                })
                return 0.2126 * r + 0.7152 * g + 0.0722 * b
            }
            const style = getComputedStyle(el)
            const [light, dark] = [luminance(toRgb(style.color)), luminance(toRgb(style.backgroundColor))].sort((a, b) => b - a)
            return (light + 0.05) / (dark + 0.05)
        })
        expect(contrast, `text contrast of the Low badge in ${theme}`).toBeGreaterThanOrEqual(4.5)
    })
}
