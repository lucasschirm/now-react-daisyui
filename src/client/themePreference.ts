import { isTheme, type Theme } from './themes'

// The theme is the ServiceNow user preference x_2350307_twdaisy.theme (docs/page-loading.md).
// The instance renders it into <html data-theme> through the Jelly block at the top of index.html, so the first paint
// already has it. The REST API in src/fluent/rest/theme-preference.now.ts reads and saves it.
const THEME_API = '/api/x_2350307_twdaisy/theme'

// The dev server serves index.html without running Jelly, so <html> keeps the literal expression `$[jvar_theme]`.
const UNRENDERED_JELLY = '$['

function apiHeaders(): Record<string, string> {
    const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json' }
    if (window.g_ck) headers['X-UserToken'] = window.g_ck
    return headers
}

// A scripted REST response is wrapped in { result }.
function themeFromResponse(body: unknown): Theme | null {
    if (typeof body !== 'object' || body === null || !('result' in body)) return null
    const { result } = body
    if (typeof result !== 'object' || result === null || !('theme' in result)) return null
    return isTheme(result.theme) ? result.theme : null
}

async function fetchThemePreference(): Promise<Theme | null> {
    const response = await fetch(THEME_API, { headers: apiHeaders(), credentials: 'same-origin' })
    if (!response.ok) throw new Error(`GET ${THEME_API} returned HTTP ${response.status}`)
    return themeFromResponse(await response.json())
}

// Saves the theme; null clears the preference, so the page follows the browser's light/dark setting.
export async function saveThemePreference(theme: Theme | null): Promise<void> {
    const response = await fetch(THEME_API, {
        method: 'PUT',
        headers: apiHeaders(),
        credentials: 'same-origin',
        // keepalive: the save still completes when the user leaves the page right after picking a theme.
        keepalive: true,
        body: JSON.stringify({ theme: theme ?? '' }),
    })
    if (!response.ok) throw new Error(`PUT ${THEME_API} returned HTTP ${response.status}`)
}

// The theme the page starts with. On the instance it is already on <html>, rendered by the server. On the dev server the
// attribute is the unrendered Jelly expression, so it is removed and the preference is fetched from the REST API.
// A value that is not a known theme is removed, because daisyUI follows the browser only when there is no data-theme.
export async function resolveInitialTheme(): Promise<Theme | null> {
    const root = document.documentElement
    const rendered = root.getAttribute('data-theme')
    if (rendered === null || isTheme(rendered)) return rendered
    root.removeAttribute('data-theme')
    if (!rendered.startsWith(UNRENDERED_JELLY)) return null
    try {
        const theme = await fetchThemePreference()
        if (theme !== null) root.setAttribute('data-theme', theme)
        return theme
    } catch (error) {
        console.warn('The theme preference could not be read, so the default theme is used.', error)
        return null
    }
}
