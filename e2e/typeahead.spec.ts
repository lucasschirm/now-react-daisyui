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
            const matches = IMAGE_NAMES.filter((name) => name.includes(request.search.toLowerCase()))
            const result = matches
                .slice(request.offset, request.offset + request.limit)
                .map((name) => ({ sys_id: `id-${name}`, name }))
            // The page may have aborted the request; fulfilling a cancelled request throws.
            await route
                .fulfill(
                    failed || request.search === 'fail'
                        ? { status: 500, json: { error: { message: 'failed' } } }
                        : { status: 200, json: { result }, headers: { 'X-Total-Count': String(matches.length) } }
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

function section(page: Page, id: 'lazy-search' | 'paged-search'): Locator {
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
