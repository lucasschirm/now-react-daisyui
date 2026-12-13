// The daisyUI themes enabled in src/client/styles/app.css. Keep the two lists in sync.
export const themes = ['light', 'dark', 'sand', 'sand-dark'] as const

export type Theme = (typeof themes)[number]

// Friendly names for the theme switchers. Keys are the theme names above, so a new theme fails to typecheck until it has a label.
export const THEME_LABELS: Record<Theme, string> = {
    light: 'Light',
    dark: 'Dark',
    sand: 'Sand',
    'sand-dark': 'Sand dark',
}
