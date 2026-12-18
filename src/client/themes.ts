// The daisyUI themes enabled in src/client/styles/app.css. Keep the two lists in sync.
export const themes = ['light', 'dark', 'sand', 'sand-dark'] as const

export type Theme = (typeof themes)[number]

export function isTheme(value: unknown): value is Theme {
    return themes.some((theme) => theme === value)
}

// Friendly names for the theme switchers. Keys are the theme names above, so a new theme fails to typecheck until it has a label.
export const THEME_LABELS: Record<Theme, string> = {
    light: 'Light',
    dark: 'Dark',
    sand: 'Sand',
    'sand-dark': 'Sand dark',
}

// The light/dark switch flips within a family: light and dark, sand and sand-dark. With no stored theme (null), daisyUI
// shows the default family, Sand: sand-dark when the browser prefers dark, sand otherwise (app.css).
const OTHER_SCHEME: Record<Theme, Theme> = { light: 'dark', dark: 'light', sand: 'sand-dark', 'sand-dark': 'sand' }

export function isDarkTheme(theme: Theme | null, prefersDark: boolean): boolean {
    if (theme === null) return prefersDark
    return theme === 'dark' || theme === 'sand-dark'
}

export function toggleScheme(theme: Theme | null, prefersDark: boolean): Theme {
    if (theme === null) return prefersDark ? 'sand' : 'sand-dark'
    return OTHER_SCHEME[theme]
}
