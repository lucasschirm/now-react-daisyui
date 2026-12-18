import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import type { Theme } from '../themes'
import { saveThemePreference } from '../themePreference'

// Shared theme state, applied as data-theme on <html>. The choice is the ServiceNow user preference
// x_2350307_twdaisy.theme (themePreference.ts, docs/page-loading.md), so it follows the user to any browser.
// With no theme (null), data-theme is removed, so daisyUI's defaults apply (sand, or sand-dark when the browser prefers dark).

type ThemeState = { theme: Theme | null; setTheme: (theme: Theme | null) => void }

const ThemeContext = createContext<ThemeState | null>(null)

export function ThemeProvider({ initialTheme, children }: { initialTheme: Theme | null; children: ReactNode }): JSX.Element {
    const [theme, setThemeState] = useState<Theme | null>(initialTheme)
    // Saves run one after another, so quick changes reach the instance in the order they were made.
    const pendingSave = useRef<Promise<void>>(Promise.resolve())

    useEffect(() => {
        const root = document.documentElement
        if (theme === null) root.removeAttribute('data-theme')
        else root.setAttribute('data-theme', theme)
    }, [theme])

    const setTheme = useCallback((next: Theme | null) => {
        setThemeState(next)
        pendingSave.current = pendingSave.current
            .then(() => saveThemePreference(next))
            .catch((error: unknown) => {
                // The theme still applies for this page view.
                console.warn('The theme preference could not be saved.', error)
            })
    }, [])

    return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme(): { theme: Theme | null; setTheme: (theme: Theme | null) => void } {
    const context = useContext(ThemeContext)
    if (context === null) throw new Error('useTheme must be used inside <ThemeProvider>')
    return context
}
