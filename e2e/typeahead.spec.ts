import type { Locator, Page, Route } from '@playwright/test'
import { pageUrl } from './helpers'
import { installRenderCounter, renderCount, resetRenderCount } from './renderCounter'
import { expect, test } from './themePreference'

// The Typeahead page: lazy search, load on open and pagination. The page reads db_image through the Table API; here
// that endpoint is stubbed with a fixed list of 120 names, and each response waits until the test calls release(), so
// "the request is in flight" is a state the test controls. The debounce runs on Playwright's clock. See
// docs/typeahead.md.

const T0 = new Date('2026-01-05T09:00:00Z').getTime()

const WORDS = ['alert', 'banner', 'calendar', 'chart', 'document', 'folder', 'header', 'logo', 'print', 'priority', 'search', 'user']
const IMAGE_NAMES = WORDS.flatMap((word) => [...Array(10).keys()].map((index) => `${word}_${index + 1}.png`))

// Names wider than the dropdown. A search containing "long" answers from this list, so the counts above stay as they are.
// The first two have no break point at all; the last two break at hyphens and spaces.
const LONG_NAMES = [
    'long_image_name_without_any_break_point_at_all.png',
    'LongCamelCaseImageNameWithoutAnyBreakPointAtAll.png',
    'this-is-my-specific-long-file-name-with-hyphens.png',
    'a long image name with many words wider than the dropdown.png',
]

// The preselected demo's image. Only a search for exactly this name answers it, so the counts above stay as they are.
const PRESELECTED_NAME = '10on.png'

// Two rows share the name twin.png with different sys_ids. Only a search for exactly "twin" answers them.
const TWIN_ROWS = [
    { sys_id: 'id-twin-a', name: 'twin.png' },
    { sys_id: 'id-twin-b', name: 'twin.png' },
]

type TableRequest = { search: string; offset: number; limit: number }

// The stubbed db_image endpoint. requests lists every request the page sent; release() answers the ones waiting, or
// fails them with status 500 when failed is true.
type ImageTable = { requests: TableRequest[]; release: (failed?: boolean) => Promise<void> }

async function stubImageTable(page: Page): Promise<ImageTable> {
    const requests: TableRequest[] = []
    const waiting: { request: TableRequest; route: Route }[] = []
    await page.route(
        (url) => url.pathname.endsWith('/api/now/table/db_image'),
        (route) => {
            const params = new URL(route.request().url()).searchParams
            // A stable order: names repeat in db_image, so sys_id breaks ties and offset pages never overlap.
            const query = params.get('sysparm_query') ?? ''
            const match = /^(?:nameLIKE(.*)\^)?ORDERBYname\^ORDERBYsys_id$/.exec(query)
            const search = match ? (match[1] ?? '') : `unexpected query: ${query}`
            const request = { search, offset: Number(params.get('sysparm_offset')), limit: Number(params.get('sysparm_limit')) }
            requests.push(request)
            waiting.push({ request, route })
        }
    )
    async function release(failed = false) {
        for (const { request, route } of waiting.splice(0)) {
            const matches = request.search.toLowerCase().includes('long')
                ? LONG_NAMES
                : request.search === PRESELECTED_NAME
                  ? [PRESELECTED_NAME]
                  : IMAGE_NAMES.filter((name) => name.includes(request.search.toLowerCase()))
            const rows = request.search === 'twin' ? TWIN_ROWS : matches.map((name) => ({ sys_id: `id-${name}`, name }))
            const result = rows.slice(request.offset, request.offset + request.limit)
            // The page may have aborted the request; fulfilling a cancelled request throws.
            await route
                .fulfill(
                    failed || request.search === 'fail'
                        ? { status: 500, json: { error: { message: 'failed' } } }
                        : { status: 200, json: { result }, headers: { 'X-Total-Count': String(rows.length) } }
                )
                .catch(() => {})
        }
    }
    return { requests, release }
}

let images: ImageTable

// The requests for typed text: focusing the field also sends an open request with an empty search.
function typedRequests(): TableRequest[] {
    return images.requests.filter((request) => request.search !== '')
}

test.use({ viewport: { width: 1280, height: 900 } })

test.beforeEach(async ({ page }) => {
    images = await stubImageTable(page)
    await installRenderCounter(page)
    await page.clock.install({ time: T0 })
    await page.goto(pageUrl('typeahead'), { waitUntil: 'networkidle' })
    await expect(page.locator('main h1')).toHaveText('Typeahead')
    // The loading overlay leaves on timers; pausing the clock before it goes would keep the page inert.
    await expect(page.locator('#app-loader')).toHaveCount(0)
    await page.clock.pauseAt(T0 + 10_000)
})

function section(
    page: Page,
    id: 'lazy-search' | 'paged-search' | 'empty-search' | 'slow-search' | 'preselected-value' | 'multiple-selection'
): Locator {
    return page.locator(`#${id}`)
}

function input(scope: Locator): Locator {
    return scope.getByRole('combobox')
}

// The dropdown panel; the live region repeats its status text, so status checks look here.
function panel(scope: Locator): Locator {
    return scope.locator('.dropdown-content')
}

function options(scope: Locator): Locator {
    return scope.getByRole('listbox').getByRole('option')
}

async function log(scope: Locator): Promise<string[]> {
    return scope.getByRole('list', { name: 'Request log' }).getByRole('listitem').allTextContents()
}

// Only the search entries: focusing the field also logs an open entry.
async function searches(scope: Locator): Promise<string[]> {
    return (await log(scope)).filter((entry) => entry.startsWith('search'))
}

test('typing shows Searching at once and calls onSearch once after 500 ms', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially('pri')
    await expect(lazy.getByText('Searching…')).toBeVisible()
    expect(await searches(lazy)).toEqual([])
    await page.clock.runFor(499)
    expect(await searches(lazy)).toEqual([])
    await page.clock.runFor(1)
    await expect.poll(() => searches(lazy)).toEqual(['search "pri"'])
    await expect.poll(() => typedRequests()).toEqual([{ search: 'pri', offset: 0, limit: 20 }])
    await images.release()
    await expect(lazy.getByText('Searching…')).toBeHidden()
    await expect(options(lazy).first()).toBeVisible()
    for (const text of await options(lazy).allTextContents()) expect(text).toMatch(/pri/i)
})

test('a search with no images shows No matches', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially('zzz')
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests().length).toBe(1)
    await images.release()
    await expect(panel(lazy).getByText('No matches')).toBeVisible()
    await expect(lazy.getByRole('listbox')).toHaveCount(0)
    await expect(input(lazy)).toHaveAttribute('aria-expanded', 'false')
})

test('debounceMs shortens the wait', async ({ page }) => {
    const paged = section(page, 'paged-search')
    await input(paged).pressSequentially('a')
    await page.clock.runFor(249)
    expect(await searches(paged)).not.toContain('search "a"')
    await page.clock.runFor(1)
    await expect.poll(() => searches(paged)).toContain('search "a"')
})

test('a new keystroke aborts the request in flight', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially('a')
    await page.clock.runFor(500)
    await expect.poll(() => searches(lazy)).toEqual(['search "a"'])
    await input(lazy).pressSequentially('n')
    // The keystroke aborted the "a" request, so its late answer is ignored.
    await images.release()
    await expect(lazy.getByText('Searching…')).toBeVisible()
    await expect(options(lazy)).toHaveCount(0)
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests().map((request) => request.search)).toEqual(['a', 'an'])
    await images.release()
    await expect(options(lazy).first()).toBeVisible()
    for (const text of await options(lazy).allTextContents()) expect(text).toMatch(/an/i)
})

test('a failed request stops loading through the loading prop', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially('fail')
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests().length).toBe(1)
    await images.release()
    await expect(lazy.getByText('Searching…')).toBeHidden()
    await expect(lazy.getByText('Could not load images.')).toBeVisible()
})

test('focusing the empty field calls onPopoverOpened with an empty search', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await expect.poll(() => log(lazy)).toEqual(['open ""'])
    await expect(lazy.getByText('Searching…')).toBeVisible()
    await expect.poll(() => images.requests).toEqual([{ search: '', offset: 0, limit: 20 }])
    await images.release()
    await expect(options(lazy)).toHaveCount(20)
})

test('reopening passes the current text', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await images.release()
    await input(lazy).pressSequentially('an')
    await page.clock.runFor(500)
    await images.release()
    await page.keyboard.press('Escape')
    await lazy.getByRole('button', { name: 'Show images' }).click()
    await expect.poll(async () => (await log(lazy)).at(-1)).toBe('open "an"')
    expect((await log(lazy)).filter((entry) => entry.startsWith('open'))).toHaveLength(2)
})

test('the chevron on an unfocused field opens once', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await lazy.getByRole('button', { name: 'Show images' }).click()
    await expect.poll(() => log(lazy)).toEqual(['open ""'])
    await expect(input(lazy)).toBeFocused()
})

test('typing to reopen does not call onPopoverOpened', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await images.release()
    await page.keyboard.press('Escape')
    await input(lazy).pressSequentially('b')
    await page.clock.runFor(500)
    await expect.poll(() => log(lazy)).toEqual(['open ""', 'search "b"'])
})

test('closing during the debounce sends no search', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await input(lazy).pressSequentially('a')
    await page.keyboard.press('Tab')
    await page.clock.runFor(1000)
    expect(await searches(lazy)).toEqual([])
})

async function scrollToEnd(scope: Locator): Promise<void> {
    await panel(scope).evaluate((element) => {
        element.scrollTop = element.scrollHeight
    })
}

async function openPaged(page: Page): Promise<Locator> {
    const paged = section(page, 'paged-search')
    await input(paged).focus()
    await expect.poll(() => images.requests.length).toBe(1)
    await images.release()
    await expect(options(paged)).toHaveCount(20)
    return paged
}

test('scrolling to the end requests the next page once and appends it', async ({ page }) => {
    const paged = await openPaged(page)
    await options(paged).first().evaluate((element) => {
        element.dataset.mark = '1'
    })
    await scrollToEnd(paged)
    await expect.poll(async () => (await log(paged)).at(-1)).toBe('page 2 ""')
    await expect(paged.getByText('Loading more…')).toBeVisible()
    const scrollTop = await panel(paged).evaluate((element) => element.scrollTop)
    expect(scrollTop).toBeGreaterThan(0)
    // Leaving the end and coming back while the page loads asks for nothing more.
    await panel(paged).evaluate((element) => {
        element.scrollTop = 0
    })
    await scrollToEnd(paged)
    await page.waitForTimeout(300)
    expect((await log(paged)).filter((entry) => entry.startsWith('page'))).toEqual(['page 2 ""'])
    expect(images.requests).toEqual([
        { search: '', offset: 0, limit: 20 },
        { search: '', offset: 20, limit: 20 },
    ])
    await images.release()
    await expect(options(paged)).toHaveCount(40)
    await expect(options(paged).first()).toHaveAttribute('data-mark', '1')
    expect(await panel(paged).evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
})

test('appending a page renders only the new rows', async ({ page }) => {
    const paged = await openPaged(page)
    await scrollToEnd(paged)
    await expect.poll(() => images.requests.length).toBe(2)
    await resetRenderCount(page)
    await images.release()
    await expect(options(paged)).toHaveCount(40)
    await expect.poll(() => renderCount(page, 'TypeaheadOption')).toBe(20)
})

test('the last page stops asking', async ({ page }) => {
    const paged = await openPaged(page)
    for (const next of [2, 3, 4, 5, 6]) {
        await scrollToEnd(paged)
        await expect.poll(() => images.requests.length).toBe(next)
        await images.release()
        await expect(options(paged)).toHaveCount(next * 20)
    }
    await expect(paged.getByText('Loading more…')).toHaveCount(0)
    await scrollToEnd(paged)
    await page.waitForTimeout(300)
    expect(images.requests).toHaveLength(6)
})

test('a sentinel that stays visible keeps loading', async ({ page }) => {
    await page.addStyleTag({ content: '#paged-search .dropdown-content { max-height: none !important }' })
    const paged = await openPaged(page)
    for (const next of [2, 3, 4, 5, 6]) {
        await expect.poll(() => images.requests.length).toBe(next)
        await images.release()
    }
    await expect(options(paged)).toHaveCount(120)
    expect((await log(paged)).filter((entry) => entry.startsWith('page'))).toEqual([
        'page 2 ""',
        'page 3 ""',
        'page 4 ""',
        'page 5 ""',
        'page 6 ""',
    ])
})

test('ArrowDown on the last loaded option does not wrap while pages remain', async ({ page }) => {
    const paged = await openPaged(page)
    for (let press = 0; press < 21; press++) await page.keyboard.press('ArrowDown')
    const lastId = await options(paged).nth(19).getAttribute('id')
    await expect(input(paged)).toHaveAttribute('aria-activedescendant', lastId ?? '')
    await expect.poll(() => log(paged)).toContain('page 2 ""')
})

test('a new search starts again at page 1', async ({ page }) => {
    const paged = await openPaged(page)
    await scrollToEnd(paged)
    await expect.poll(() => images.requests.length).toBe(2)
    await images.release()
    await expect(options(paged)).toHaveCount(40)
    await input(paged).pressSequentially('a')
    await page.clock.runFor(250)
    await expect.poll(() => typedRequests()).toEqual([{ search: 'a', offset: 0, limit: 20 }])
    await images.release()
    await expect(options(paged)).toHaveCount(20)
    for (const text of await options(paged).allTextContents()) expect(text).toMatch(/a/i)
    await scrollToEnd(paged)
    await expect.poll(async () => (await log(paged)).at(-1)).toBe('page 2 "a"')
})

test('a failed page request stops loading more until the next search', async ({ page }) => {
    const paged = await openPaged(page)
    await scrollToEnd(paged)
    await expect.poll(() => images.requests.length).toBe(2)
    await images.release(true)
    await expect(paged.getByText('Could not load images.')).toBeVisible()
    await expect(paged.getByText('Loading more…')).toHaveCount(0)
    await scrollToEnd(paged)
    await page.waitForTimeout(300)
    expect(images.requests).toHaveLength(2)
})

test('reopening after a failure shows Searching and clears the error', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await images.release(true)
    await expect(lazy.getByText('Could not load images.')).toBeVisible()
    await page.keyboard.press('Escape')
    await lazy.getByRole('button', { name: 'Show images' }).click()
    await expect(lazy.getByText('Searching…')).toBeVisible()
    await expect(lazy.getByText('Could not load images.')).toBeHidden()
    await images.release()
    await expect(options(lazy)).toHaveCount(20)
})

type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number }

async function box(locator: Locator): Promise<Box> {
    return locator.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height }
    })
}

// Searches "long" in Lazy search and waits for the four long names.
async function searchLong(page: Page): Promise<Locator> {
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially('long')
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests().map((request) => request.search)).toContain('long')
    await images.release()
    await expect(options(lazy)).toHaveCount(LONG_NAMES.length)
    return lazy
}

for (const width of [1280, 375]) {
    test(`long names wrap instead of scrolling sideways @ ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const lazy = await searchLong(page)
        const overflow = await panel(lazy).evaluate((element) => element.scrollWidth - element.clientWidth)
        expect(overflow, 'sideways overflow of the dropdown in px').toBeLessThanOrEqual(0)
        for (const row of await options(lazy).all()) {
            const label = await box(row.locator(':scope > span > span').first())
            const item = await box(row.locator(':scope > span'))
            expect(label.right).toBeLessThanOrEqual(item.right + 0.5)
        }
        const unbreakable = lazy.getByRole('option', { name: LONG_NAMES[0], exact: true })
        await expect(unbreakable).toHaveAttribute('aria-label', LONG_NAMES[0])
        const label = unbreakable.locator(':scope > span > span').first()
        const lineHeight = await label.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight))
        expect((await box(label)).height).toBeGreaterThan(lineHeight * 1.5)
    })
}

test('the check mark keeps its size next to a wrapped name', async ({ page }) => {
    // daisyUI scales a new panel in from 0.95 in real time, which the paused clock does not stop; without motion the
    // measured sizes are final.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    // Typing the whole name marks its row as selected. A pick would not do here: reopening after a pick lists every
    // image, and the stub's unfiltered list has no long names.
    const lazy = section(page, 'lazy-search')
    await input(lazy).pressSequentially(LONG_NAMES[1])
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests().map((request) => request.search)).toEqual([LONG_NAMES[1]])
    await images.release()
    const selected = lazy.getByRole('option', { name: LONG_NAMES[1], exact: true })
    await expect(selected).toHaveAttribute('aria-selected', 'true')
    const icon = await box(selected.locator('svg'))
    const item = await box(selected.locator(':scope > span'))
    expect(Math.round(icon.width)).toBe(16)
    expect(Math.round(icon.height)).toBe(16)
    expect(icon.right).toBeLessThanOrEqual(item.right + 0.5)
    expect(icon.left).toBeGreaterThanOrEqual(item.left - 0.5)
})

test('ArrowDown onto a two-line option shows the whole row', async ({ page }) => {
    const lazy = await searchLong(page)
    for (let press = 0; press < LONG_NAMES.length; press++) await page.keyboard.press('ArrowDown')
    const active = lazy.getByRole('option', { name: LONG_NAMES[3], exact: true })
    await expect(input(lazy)).toHaveAttribute('aria-activedescendant', (await active.getAttribute('id')) ?? '')
    const row = await box(active)
    const view = await box(panel(lazy))
    expect(row.top).toBeGreaterThanOrEqual(view.top - 0.5)
    expect(row.bottom).toBeLessThanOrEqual(view.bottom + 0.5)
})

test('the empty demo ends every search in No matches without a request', async ({ page }) => {
    const empty = section(page, 'empty-search')
    await input(empty).focus()
    await expect(empty.getByText('Searching…')).toBeVisible()
    await page.clock.runFor(300)
    await expect(panel(empty).getByText('No matches')).toBeVisible()
    await input(empty).pressSequentially('logo')
    await expect(empty.getByText('Searching…')).toBeVisible()
    await page.clock.runFor(800)
    await expect(panel(empty).getByText('No matches')).toBeVisible()
    await expect.poll(() => log(empty)).toEqual(['open ""', 'search "logo"'])
    expect(images.requests).toEqual([])
})

test('the slow demo shows Searching for 5 seconds before its items', async ({ page }) => {
    const slow = section(page, 'slow-search')
    await input(slow).focus()
    await expect.poll(() => log(slow)).toEqual(['open ""'])
    await page.clock.runFor(4999)
    await expect(slow.getByText('Searching…')).toBeVisible()
    await page.waitForTimeout(200)
    expect(images.requests).toEqual([])
    await page.clock.runFor(1)
    await expect.poll(() => images.requests).toEqual([{ search: '', offset: 0, limit: 20 }])
    await images.release()
    await expect(slow.getByText('Searching…')).toBeHidden()
    await expect(options(slow)).toHaveCount(20)
})

test('typing in the slow demo restarts the 5 seconds', async ({ page }) => {
    const slow = section(page, 'slow-search')
    await input(slow).focus()
    await page.clock.runFor(3000)
    await input(slow).pressSequentially('logo')
    await page.clock.runFor(500)
    await expect.poll(() => searches(slow)).toEqual(['search "logo"'])
    // The open request was aborted by the keystroke, so its 5 seconds end without a request.
    await page.clock.runFor(4999)
    await page.waitForTimeout(200)
    expect(images.requests).toEqual([])
    await expect(slow.getByText('Searching…')).toBeVisible()
    await page.clock.runFor(1)
    await expect.poll(() => images.requests).toEqual([{ search: 'logo', offset: 0, limit: 20 }])
    await images.release()
    await expect(options(slow)).toHaveCount(10)
})

test('the preselected demo starts with its image name and requests nothing', async ({ page }) => {
    const preselected = section(page, 'preselected-value')
    await expect(input(preselected)).toHaveValue(PRESELECTED_NAME)
    expect(await log(preselected)).toEqual([])
    expect(images.requests).toEqual([])
})

// Regression: the field text used to be the search filter too, so a selected or prefilled name narrowed the list to itself.
test('opening the preselected demo shows the whole list, not just its image', async ({ page }) => {
    const preselected = section(page, 'preselected-value')
    await input(preselected).focus()
    await expect.poll(() => log(preselected)).toEqual(['open ""'])
    await expect.poll(() => images.requests).toEqual([{ search: '', offset: 0, limit: 20 }])
    await images.release()
    await expect(options(preselected)).toHaveCount(20)
    await expect(input(preselected)).toHaveValue(PRESELECTED_NAME)
})

test('after a pick, reopening shows the whole list with the pick checked', async ({ page }) => {
    const lazy = section(page, 'lazy-search')
    await input(lazy).focus()
    await expect.poll(() => images.requests.length).toBe(1)
    await images.release()
    await input(lazy).pressSequentially('banner')
    await page.clock.runFor(500)
    await expect.poll(() => typedRequests()).toEqual([{ search: 'banner', offset: 0, limit: 20 }])
    await images.release()
    await options(lazy).filter({ hasText: 'banner_2.png' }).click()
    await expect(input(lazy)).toHaveValue('banner_2.png')
    await lazy.getByRole('button', { name: 'Show images' }).click()
    await expect.poll(async () => (await log(lazy)).at(-1)).toBe('open ""')
    await expect.poll(() => images.requests.at(-1)).toEqual({ search: '', offset: 0, limit: 20 })
    await images.release()
    await expect(options(lazy)).toHaveCount(20)
    await expect(options(lazy).filter({ hasText: 'banner_2.png' })).toHaveAttribute('aria-selected', 'true')
    await expect(input(lazy)).toHaveValue('banner_2.png')
})

test('after a pick, the next page keeps the empty filter', async ({ page }) => {
    const paged = section(page, 'paged-search')
    await input(paged).focus()
    await expect.poll(() => images.requests.length).toBe(1)
    await images.release()
    await input(paged).pressSequentially('banner')
    await page.clock.runFor(250)
    await expect.poll(() => typedRequests()).toEqual([{ search: 'banner', offset: 0, limit: 20 }])
    await images.release()
    await options(paged).filter({ hasText: 'banner_2.png' }).click()
    await paged.getByRole('button', { name: 'Show images' }).click()
    await expect.poll(() => images.requests.at(-1)).toEqual({ search: '', offset: 0, limit: 20 })
    await images.release()
    await expect(options(paged)).toHaveCount(20)
    await scrollToEnd(paged)
    await expect.poll(async () => (await log(paged)).at(-1)).toBe('page 2 ""')
})

// Multiple selection demo: paged db_image, 250 ms debounce, nothing selected at the start.

function multiple(page: Page): Locator {
    return section(page, 'multiple-selection')
}

function option(scope: Locator, name: string): Locator {
    return scope.getByRole('option', { name, exact: true })
}

// The field box: the daisyUI input wrapper that holds the badges and the text input.
function field(scope: Locator): Locator {
    return scope.locator('.dropdown > .input')
}

// Types a search, lets the debounce run and answers the request. The list stays open.
async function searchMultiple(page: Page, text: string, names?: string[]): Promise<Locator> {
    const scope = multiple(page)
    await input(scope).fill(text)
    await page.clock.runFor(250)
    await expect.poll(() => images.requests.at(-1)).toEqual({ search: text, offset: 0, limit: 20 })
    await images.release()
    if (names) await expect(options(scope)).toHaveCount(names.length)
    return scope
}

test('picking two rows keeps the list open and picking one again deselects it', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_2.png').click()
    await option(scope, 'banner_3.png').click()
    await expect(scope.getByRole('listbox')).toBeVisible()
    await expect(scope.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'true')
    await expect(option(scope, 'banner_3.png')).toHaveAttribute('aria-selected', 'true')
    await expect(input(scope)).toHaveValue('banner')
    await option(scope, 'banner_2.png').click()
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'false')
    await expect(option(scope, 'banner_3.png')).toHaveAttribute('aria-selected', 'true')
    await expect(scope.getByRole('listbox')).toBeVisible()
})

test('the selection survives a new search and a loaded second page', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_2.png').click()
    await searchMultiple(page, 'alert')
    await expect(scope.getByText('1 selected', { exact: true })).toBeVisible()
    await searchMultiple(page, '')
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'true')
    await scrollToEnd(scope)
    await expect.poll(() => images.requests.at(-1)).toEqual({ search: '', offset: 20, limit: 20 })
    await images.release()
    await expect(options(scope)).toHaveCount(40)
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'true')
})

test('closing clears the search text and reopening requests an empty search', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_2.png').click()
    await page.keyboard.press('Escape')
    await expect(input(scope)).toHaveValue('')
    await expect(scope.getByRole('button', { name: 'Remove banner_2.png', exact: true })).toBeVisible()
    await scope.getByRole('button', { name: 'Show images' }).click()
    await expect.poll(async () => (await log(scope)).at(-1)).toBe('open ""')
    await expect.poll(() => images.requests.at(-1)).toEqual({ search: '', offset: 0, limit: 20 })
    await images.release()
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'true')
})

test('rows with the same name are selected separately', async ({ page }) => {
    const scope = await searchMultiple(page, 'twin', ['twin.png', 'twin.png'])
    const first = options(scope).nth(0)
    const second = options(scope).nth(1)
    await first.click()
    await expect(first).toHaveAttribute('aria-selected', 'true')
    await expect(second).toHaveAttribute('aria-selected', 'false')
    await second.click()
    await expect(first).toHaveAttribute('aria-selected', 'true')
    await expect(second).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('button', { name: 'Remove twin.png', exact: true })).toHaveCount(2)
})

test('closed with four selected: two remove buttons, a +2 count, the same height and no panel', async ({ page }) => {
    const scope = multiple(page)
    const emptyHeight = (await box(field(scope))).height
    const searched = await searchMultiple(page, 'banner')
    for (const name of ['banner_1.png', 'banner_2.png', 'banner_3.png', 'banner_4.png']) await option(searched, name).click()
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('button', { name: /^Remove /, exact: false })).toHaveCount(2)
    await expect(scope.getByRole('button', { name: 'Remove banner_1.png', exact: true })).toBeVisible()
    await expect(scope.getByRole('button', { name: 'Remove banner_2.png', exact: true })).toBeVisible()
    await expect(scope.getByText('+2', { exact: true })).toBeVisible()
    await expect(scope.getByRole('listbox')).toHaveCount(0)
    await expect(panel(scope)).toHaveCount(0)
    expect(Math.round((await box(field(scope))).height)).toBe(Math.round(emptyHeight))
})

test('keyboard removal moves focus to the next remove button, then to the input', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await option(scope, 'banner_2.png').click()
    await page.keyboard.press('Escape')
    const firstRemove = scope.getByRole('button', { name: 'Remove banner_1.png', exact: true })
    await firstRemove.focus()
    await page.keyboard.press('Enter')
    await expect(firstRemove).toHaveCount(0)
    await expect(scope.getByRole('button', { name: 'Remove banner_2.png', exact: true })).toBeFocused()
    await expect(scope.getByRole('listbox')).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(input(scope)).toBeFocused()
    await expect(scope.getByRole('listbox')).toHaveCount(0)
})

test('the clear button empties the selection, keeps the list open and focuses the input', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await option(scope, 'banner_2.png').click()
    await scope.getByRole('button', { name: 'Clear selection', exact: true }).click()
    await expect(option(scope, 'banner_1.png')).toHaveAttribute('aria-selected', 'false')
    await expect(option(scope, 'banner_2.png')).toHaveAttribute('aria-selected', 'false')
    await expect(scope.getByRole('listbox')).toBeVisible()
    await expect(input(scope)).toBeFocused()
})

test('Shift+Tab reaches the clear button with the list open, and Escape on it closes the list', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await input(scope).focus()
    await page.keyboard.press('Shift+Tab')
    await expect(scope.getByRole('button', { name: 'Clear selection', exact: true })).toBeFocused()
    await expect(scope.getByRole('listbox')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('listbox')).toHaveCount(0)
    await expect(input(scope)).toBeFocused()
    await expect(scope.getByRole('button', { name: 'Remove banner_1.png', exact: true })).toBeVisible()
})

test('Escape closes and keeps the selection, and a second Escape keeps it too', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_2.png').click()
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('listbox')).toHaveCount(0)
    await expect(scope.getByRole('button', { name: 'Remove banner_2.png', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('listbox')).toHaveCount(0)
    await expect(scope.getByRole('button', { name: 'Remove banner_2.png', exact: true })).toBeVisible()
})

test('toggling one row by mouse renders one TypeaheadOption', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_3.png').hover()
    await resetRenderCount(page)
    await option(scope, 'banner_2.png').click()
    await expect.poll(() => renderCount(page, 'TypeaheadOption')).toBe(1)
})

test('at 375px the closed field with long names stays one line and does not overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    const scope = multiple(page)
    const emptyHeight = (await box(field(scope))).height
    const searched = await searchMultiple(page, 'long', LONG_NAMES)
    for (const name of LONG_NAMES) await option(searched, name).click()
    await page.keyboard.press('Escape')
    await expect(scope.getByRole('button', { name: /^Remove /, exact: false })).toHaveCount(2)
    const overflow = await field(scope).evaluate((element) => element.scrollWidth - element.clientWidth)
    expect(overflow, 'sideways overflow of the field in px').toBeLessThanOrEqual(0)
    const height = (await box(field(scope))).height
    expect(Math.round(height)).toBe(Math.round(emptyHeight))
    const removeTops = await Promise.all(
        (await scope.getByRole('button', { name: /^Remove /, exact: false }).all()).map(async (button) => (await box(button)).top)
    )
    expect(Math.abs(removeTops[0] - removeTops[1])).toBeLessThanOrEqual(1)
})

// Picks the first count banner images and closes the list.
async function closedWithPicks(page: Page, count: number): Promise<Locator> {
    const scope = await searchMultiple(page, 'banner')
    for (const index of [...Array(count).keys()]) await options(scope).nth(index).click()
    await page.keyboard.press('Escape')
    await expect(panel(scope)).toHaveCount(0)
    return scope
}

function removeButtons(scope: Locator): Locator {
    return scope.getByRole('button', { name: /^Remove / })
}

test('+N shows every pick with a remove button, and the list stays closed', async ({ page }) => {
    const scope = await closedWithPicks(page, 5)
    const requestCount = images.requests.length
    const closedHeight = (await box(field(scope))).height
    await scope.getByRole('button', { name: '+3, show all selected' }).click()
    await expect(removeButtons(scope)).toHaveCount(5)
    await expect(removeButtons(scope).nth(2)).toBeFocused()
    expect((await box(field(scope))).height).toBeGreaterThan(closedHeight)

    // Each removal, by mouse or keyboard, keeps the field expanded.
    const third = await removeButtons(scope).nth(2).getAttribute('aria-label')
    const fifth = await removeButtons(scope).nth(4).getAttribute('aria-label')
    await scope.getByRole('button', { name: fifth ?? '', exact: true }).click()
    await expect(removeButtons(scope)).toHaveCount(4)
    await page.keyboard.press('Enter')
    await expect(scope.getByRole('button', { name: third ?? '', exact: true })).toHaveCount(0)
    await expect(removeButtons(scope)).toHaveCount(3)
    await expect(removeButtons(scope).nth(2)).toBeFocused()

    // A press beside the remove buttons does not open the list.
    await field(scope).locator('.badge .truncate').first().click()
    await expect(removeButtons(scope)).toHaveCount(3)
    await expect(panel(scope)).toHaveCount(0)
    expect(images.requests).toHaveLength(requestCount)
})

for (const way of ['Show less', 'Escape'] as const) {
    test(`${way} collapses the expanded field and focuses +N`, async ({ page }) => {
        const scope = await closedWithPicks(page, 4)
        const closedHeight = (await box(field(scope))).height
        const more = scope.getByRole('button', { name: '+2, show all selected' })
        await more.focus()
        await page.keyboard.press('Enter')
        await expect(removeButtons(scope)).toHaveCount(4)
        if (way === 'Escape') await page.keyboard.press('Escape')
        else await scope.getByRole('button', { name: 'Show less' }).click()
        await expect(removeButtons(scope)).toHaveCount(2)
        await expect(more).toBeFocused()
        expect((await box(field(scope))).height).toBe(closedHeight)
    })
}

// Regression: collapsing on blur moved the page between the press and the release, so the click below the field was lost.
test('a click below the expanded field is not lost, and opening the list collapses the field', async ({ page }) => {
    const scope = await closedWithPicks(page, 4)
    await scope.evaluate((element) => {
        const save = document.createElement('button')
        save.textContent = 'Save below'
        save.addEventListener('click', () => (save.textContent = 'Saved below'))
        // The demo ends the page. Without room below, the page scrolls as the field shrinks and hides the shift.
        const spacer = document.createElement('div')
        spacer.style.height = '900px'
        element.after(save, spacer)
    })
    await scope.getByRole('button', { name: '+2, show all selected' }).click()
    await expect(removeButtons(scope)).toHaveCount(4)
    await page.getByRole('button', { name: 'Save below' }).click()
    await expect(page.getByRole('button', { name: 'Saved below' })).toBeVisible()
    await expect(removeButtons(scope)).toHaveCount(4)

    await scope.getByRole('button', { name: 'Show images' }).click()
    await expect(panel(scope)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(removeButtons(scope)).toHaveCount(2)
})

test('holding Enter on +N expands the field and removes nothing', async ({ page }) => {
    const scope = await closedWithPicks(page, 5)
    await scope.getByRole('button', { name: '+3, show all selected' }).focus()
    await page.keyboard.down('Enter')
    await expect(removeButtons(scope).nth(2)).toBeFocused()
    await page.keyboard.down('Enter')
    await page.keyboard.down('Enter')
    await page.keyboard.up('Enter')
    await expect(removeButtons(scope)).toHaveCount(5)
})

for (const expandedField of [false, true]) {
    test(`a mouse removal down to two picks keeps the focus in the field @ ${expandedField ? 'Show less' : '+N'} focused`, async ({ page }) => {
        const scope = await closedWithPicks(page, 3)
        const closedHeight = (await box(field(scope))).height
        const more = scope.getByRole('button', { name: '+1, show all selected' })
        if (expandedField) {
            await more.click()
            await scope.getByRole('button', { name: 'Show less' }).focus()
        } else {
            await more.focus()
        }
        await removeButtons(scope).first().click()
        await expect(removeButtons(scope)).toHaveCount(2)
        await expect(removeButtons(scope).first()).toBeFocused()
        await expect(scope.getByRole('button', { name: 'Show less' })).toHaveCount(0)
        expect((await box(field(scope))).height).toBe(closedHeight)
    })
}

test('at 375px many expanded picks scroll inside the field without sideways overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    const scope = await closedWithPicks(page, 10)
    await scope.getByRole('button', { name: '+8, show all selected' }).click()
    await expect(removeButtons(scope)).toHaveCount(10)
    expect((await box(field(scope))).height).toBeLessThanOrEqual(180)
    expect(await field(scope).evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    await removeButtons(scope).last().click()
    await expect(removeButtons(scope)).toHaveCount(9)
})

test('a press on a badge label opens the list, and removing with the mouse does not', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await option(scope, 'banner_2.png').click()
    await page.keyboard.press('Escape')
    const requestCount = images.requests.length
    await scope.getByRole('button', { name: 'Remove banner_2.png', exact: true }).click()
    await expect(scope.getByRole('button', { name: /^Remove / })).toHaveCount(1)
    await expect(panel(scope)).toHaveCount(0)
    expect(images.requests).toHaveLength(requestCount)
    await field(scope).getByText('banner_1.png', { exact: true }).click()
    await expect(panel(scope)).toBeVisible()
})

// Regression: Chromium makes a scroll container a tab stop, so Tab landed on the panel and the list stayed open.
for (const id of ['lazy-search', 'multiple-selection'] as const) {
    test(`Tab closes a list that scrolls @ ${id}`, async ({ page }) => {
        const scope = section(page, id)
        await input(scope).focus()
        await expect.poll(() => images.requests.length).toBe(1)
        await images.release()
        await expect(options(scope)).toHaveCount(20)
        await page.keyboard.press('Tab')
        await expect(panel(scope)).toHaveCount(0)
        await expect(input(scope)).not.toBeFocused()
    })
}

// Regression: the clear button unmounted with the focus on it, and nothing could close the list.
test('deselecting the last pick while the clear button has focus moves focus to the input', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await page.keyboard.press('Shift+Tab')
    await expect(scope.getByRole('button', { name: 'Clear selection', exact: true })).toBeFocused()
    await option(scope, 'banner_1.png').click()
    await expect(input(scope)).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(panel(scope)).toHaveCount(0)
})

test('a press on the focused input of a closed field opens the list', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    await option(scope, 'banner_1.png').click()
    await page.keyboard.press('Escape')
    await expect(panel(scope)).toHaveCount(0)
    await input(scope).click()
    await expect(panel(scope)).toBeVisible()
})

test('removing another badge with the mouse leaves the focus on its remove button', async ({ page }) => {
    const scope = await searchMultiple(page, 'banner')
    for (const name of ['banner_1.png', 'banner_2.png', 'banner_3.png']) await option(scope, name).click()
    await page.keyboard.press('Escape')
    const first = scope.getByRole('button', { name: 'Remove banner_1.png', exact: true })
    await first.focus()
    await scope.getByRole('button', { name: 'Remove banner_2.png', exact: true }).click()
    await expect(scope.getByRole('button', { name: 'Remove banner_3.png', exact: true })).toBeVisible()
    await expect(first).toBeFocused()
})
