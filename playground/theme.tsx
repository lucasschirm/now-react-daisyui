import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { JSX, ReactNode } from 'react'

// The daisyUI themes enabled in src/client/styles/app.css, and the playground's own theme state. Keep the list in sync
// with src/client/themes.ts (scripts/check-source.mjs compares the two). Nothing is imported from src/client.
export const themes = ['light', 'dark', 'sand', 'sand-dark'] as const

export type Theme = (typeof themes)[number]

export function isTheme(value: unknown): value is Theme {
    return themes.some((theme) => theme === value)
}

export const THEME_LABELS: Record<Theme, string> = {
    light: 'Light',
    dark: 'Dark',
    sand: 'Sand',
    'sand-dark': 'Sand dark',
}

// The choice lives in this browser only. No theme (null) is "System": data-theme is removed and app.css's default
// applies, Sand (Sand dark when the browser prefers dark). See docs/sand-theme.md, "Default theme".
const STORAGE_KEY = 'playground-theme'

// Storage throws in some private windows and with blocked site data, so every access is guarded.
function readSavedTheme(): Theme | null {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY)
        return isTheme(value) ? value : null
    } catch {
        return null
    }
}

function saveTheme(theme: Theme | null): void {
    try {
        if (theme === null) window.localStorage.removeItem(STORAGE_KEY)
        else window.localStorage.setItem(STORAGE_KEY, theme)
    } catch {
        // The choice still applies for this page view.
    }
}

type ThemeState = { theme: Theme | null; setTheme: (theme: Theme | null) => void }

const ThemeContext = createContext<ThemeState | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }): JSX.Element {
    const [theme, setThemeState] = useState<Theme | null>(readSavedTheme)

    useEffect(() => {
        const root = document.documentElement
        if (theme === null) root.removeAttribute('data-theme')
        else root.setAttribute('data-theme', theme)
    }, [theme])

    const setTheme = useCallback((next: Theme | null) => {
        saveTheme(next)
        setThemeState(next)
    }, [])

    return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeState {
    const context = useContext(ThemeContext)
    if (context === null) throw new Error('useTheme must be used inside <ThemeProvider>')
    return context
}
