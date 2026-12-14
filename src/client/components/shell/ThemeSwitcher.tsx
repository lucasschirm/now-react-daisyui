import type { JSX } from 'react'
import { useTheme } from '../ThemeProvider'
import { THEME_LABELS, themes } from '../../themes'

// The theme switcher is a daisyUI dropdown of theme-controller radios. The radios are controlled by
// the shared theme state, so every theme-controller on the page stays in sync.
export default function ThemeSwitcher(): JSX.Element {
    const { theme, setTheme } = useTheme()
    return (
        <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-sm">
                Theme
            </div>
            <div tabIndex={0} className="dropdown-content bg-base-300 rounded-box z-10 w-52 p-2 shadow-2xl">
                <ul className="menu">
                    {themes.map((value) => (
                        <li key={value}>
                            <input
                                type="radio"
                                name="theme-dropdown"
                                className="theme-controller btn btn-sm btn-ghost btn-block justify-start"
                                aria-label={THEME_LABELS[value]}
                                value={value}
                                checked={theme === value}
                                onChange={() => setTheme(value)}
                            />
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
