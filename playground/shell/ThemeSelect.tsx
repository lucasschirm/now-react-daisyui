import type { ChangeEvent, JSX } from 'react'
import { isTheme, THEME_LABELS, themes, useTheme } from '../theme'

const SYSTEM = 'system'

export default function ThemeSelect(): JSX.Element {
    const { theme, setTheme } = useTheme()

    function onChange(event: ChangeEvent<HTMLSelectElement>) {
        const value = event.target.value
        setTheme(isTheme(value) ? value : null)
    }

    return (
        <select aria-label="Theme" className="select select-sm w-40" value={theme ?? SYSTEM} onChange={onChange}>
            <option value={SYSTEM}>System</option>
            {themes.map((name) => (
                <option key={name} value={name}>
                    {THEME_LABELS[name]}
                </option>
            ))}
        </select>
    )
}
