import { test as base, type Page, type Route } from '@playwright/test'
import { isTheme } from '../src/client/themes'
import { baseUrl, isInstanceUrl } from './helpers'

// The theme is the ServiceNow user preference x_2350307_twdaisy.theme (docs/page-loading.md). Every test runs as the
// same user, on four workers, so a real preference would leak between tests. This fixture stands in for it, per test:
//   - the theme REST API (GET and PUT /api/x_2350307_twdaisy/theme) answers from the store below;
//   - on an instance, the page HTML gets data-theme rendered from the store, the way the Jelly block does it. The dev
//     server does not run Jelly, so there the page reads the theme through GET, which this fixture answers. The dev
//     HTML is not rewritten: a document served by route.fulfill counts as public to Chromium, which then blocks the dev
//     server's livereload script on localhost (Local Network Access).
// e2e/runtime.spec.ts checks the real preference on an instance, and does not use this fixture.

export type ThemeStore = {
    // The saved preference, as stored. A value that is not a known theme is rendered and returned as "no theme", as the
    // instance does.
    theme: string | null
    // Every value the page saved with PUT, in order.
    saved: (string | null)[]
    // Render data-theme into the page HTML. On by default on an instance, off on the dev server (see above). false
    // leaves the HTML as served.
    renderDocument: boolean
}

const THEME_API = /\/api\/x_2350307_twdaisy\/theme(\?|$)/
const stores = new WeakMap<Page, ThemeStore>()

// The store of the page's fixture, for helpers that only have the page.
export function themeStoreFor(page: Page): ThemeStore {
    const store = stores.get(page)
    if (store === undefined) throw new Error('No theme fixture for this page. Import test from ./themePreference.')
    return store
}

// Renders data-theme on <html> as the Jelly block does: the theme, or "null" when there is none.
export function renderThemeAttribute(html: string, theme: string | null): string {
    const rendered = isTheme(theme) ? theme : 'null'
    return html.replace(/<html\b[^>]*>/i, (tag) => tag.replace(/\sdata-theme="[^"]*"/, ` data-theme="${rendered}"`))
}

async function answerThemeApi(route: Route, store: ThemeStore): Promise<void> {
    const request = route.request()
    if (request.method() === 'PUT') {
        const body: unknown = request.postDataJSON()
        const requested = typeof body === 'object' && body !== null && 'theme' in body ? body.theme : undefined
        const next = requested === '' || requested === null || requested === undefined ? null : String(requested)
        if (next !== null && !isTheme(next)) {
            await route.fulfill({ status: 400, json: { result: { error: `Unknown theme: ${next}` } } })
            return
        }
        store.theme = next
        store.saved.push(next)
    }
    await route.fulfill({ json: { result: { theme: isTheme(store.theme) ? store.theme : null } } })
}

async function mockThemePreference(page: Page): Promise<ThemeStore> {
    const store: ThemeStore = { theme: null, saved: [], renderDocument: isInstanceUrl() }
    stores.set(page, store)
    await page.route(THEME_API, (route) => answerThemeApi(route, store))
    const pagePath = new URL(baseUrl()).pathname
    await page.route(
        (url) => url.pathname === pagePath,
        async (route) => {
            if (!store.renderDocument || route.request().resourceType() !== 'document') {
                await route.fallback()
                return
            }
            const response = await route.fetch()
            await route.fulfill({ response, body: renderThemeAttribute(await response.text(), store.theme) })
        }
    )
    return store
}

// Use this test in place of @playwright/test's. Set themePreference.theme before page.goto to start with a theme.
export const test = base.extend<{ themePreference: ThemeStore }>({
    themePreference: [
        async ({ page }, use) => {
            await use(await mockThemePreference(page))
        },
        { auto: true },
    ],
})

export { expect } from '@playwright/test'
