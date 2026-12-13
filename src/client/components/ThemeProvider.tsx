import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { themes, type Theme } from '../themes'

// Shared theme state. The choice is stored in localStorage and applied as data-theme on <html>.
// With no stored theme, data-theme is removed, so daisyUI's defaults apply (light, or dark when the browser prefers dark).
// Storage can throw (private mode, blocked site data), so every access is wrapped in try/catch.
const STORAGE_KEY = 'showcase-theme'

type ThemeState = { theme: Theme | null; setTheme: (theme: Theme | null) => void }

const ThemeContext = createContext<ThemeState | null>(null)

function isTheme(value: string | null): value is Theme {
    return themes.some((theme) => theme === value)
}

function readStoredTheme(): Theme | null {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        return isTheme(stored) ? stored : null
    } catch {
        return null
    }
}

function writeStoredTheme(theme: Theme | null) {
    try {
        if (theme === null) window.localStorage.removeItem(STORAGE_KEY)
        else window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
        // Storage unavailable: the theme still applies for this page view.
    }
}

export function ThemeProvider({ children }: { children: ReactNode }): JSX.Element {
    const [theme, setThemeState] = useState<Theme | null>(readStoredTheme)

    useEffect(() => {
        const root = document.documentElement
        if (theme === null) root.removeAttribute('data-theme')
        else root.setAttribute('data-theme', theme)
    }, [theme])

    const setTheme = useCallback((next: Theme | null) => {
        writeStoredTheme(next)
        setThemeState(next)
    }, [])

    return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme(): { theme: Theme | null; setTheme: (theme: Theme | null) => void } {
    const context = useContext(ThemeContext)
    if (context === null) throw new Error('useTheme must be used inside <ThemeProvider>')
    return context
}
