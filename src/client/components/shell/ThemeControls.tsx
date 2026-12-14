import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { Moon, Palette } from 'lucide-react'
import { useTheme } from '../ThemeProvider'
import { THEME_LABELS, isDarkTheme, themes, toggleScheme, type Theme } from '../../themes'
import type { TooltipBindings } from './RailTooltip'
import { itemClass, itemLabelClass } from './railItem'

// The light/dark switch and the theme menu, pinned at the bottom of the rail and of the phone panel (docs/showcase-shell.md).
// Both rows use the page links' row look (railItem.ts). `tooltip` is the rail's tooltip binding. The phone panel passes
// none, because the panel is always expanded and shows no tooltips.

// Tracks prefers-color-scheme, so the switch's state follows the browser when no theme is stored.
function usePrefersDark(): boolean {
    const [prefersDark, setPrefersDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)')
        const onChange = () => setPrefersDark(query.matches)
        query.addEventListener('change', onChange)
        return () => query.removeEventListener('change', onChange)
    }, [])
    return prefersDark
}

export default function ThemeControls(props: { expanded: boolean; tooltip?: (label: string) => TooltipBindings }): JSX.Element {
    const { expanded, tooltip } = props
    const { theme, setTheme } = useTheme()
    const prefersDark = usePrefersDark()
    const [open, setOpen] = useState(false)
    const wrapRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const dark = isDarkTheme(theme, prefersDark)
    const tip = (label: string) => tooltip?.(label) ?? {}

    // Escape closes the theme menu and returns focus to its button. It is captured on window and stopped there, so the
    // phone panel's own Escape (which closes the whole panel) does not also fire.
    useEffect(() => {
        if (!open) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setOpen(false)
            buttonRef.current?.focus()
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
    }, [open])

    // A mousedown outside the row and its menu closes the menu.
    useEffect(() => {
        if (!open) return
        function onMouseDown(event: MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', onMouseDown)
        return () => document.removeEventListener('mousedown', onMouseDown)
    }, [open])

    function pick(value: Theme) {
        setTheme(value)
        setOpen(false)
        buttonRef.current?.focus()
    }

    const currentLabel = theme === null ? 'Default' : THEME_LABELS[theme]

    return (
        <div className="flex w-full flex-col items-start gap-1">
            <button
                type="button"
                role="switch"
                aria-checked={dark}
                aria-label="Dark theme"
                className={itemClass(false, expanded)}
                onClick={() => setTheme(toggleScheme(theme, prefersDark))}
                {...tip('Dark theme')}
            >
                <Moon size={20} strokeWidth={1.5} aria-hidden="true" />
                <span className={itemLabelClass(expanded)}>Dark theme</span>
                {expanded && (
                    <input type="checkbox" className="toggle toggle-sm pointer-events-none" tabIndex={-1} readOnly checked={dark} aria-hidden="true" />
                )}
            </button>

            <div ref={wrapRef} className="relative w-full">
                {open && (
                    <div
                        role="menu"
                        aria-label="Theme"
                        className="absolute bottom-full left-0 mb-2 flex w-[13.5rem] flex-col gap-1 rounded-2xl bg-base-100 p-2 shadow-lg z-[1001]"
                    >
                        {themes.map((value) => (
                            <input
                                key={value}
                                type="radio"
                                name="shell-theme"
                                className="theme-controller btn btn-ghost btn-sm btn-block justify-start"
                                aria-label={THEME_LABELS[value]}
                                value={value}
                                checked={theme === value}
                                onChange={() => pick(value)}
                            />
                        ))}
                    </div>
                )}
                <button
                    ref={buttonRef}
                    type="button"
                    aria-label="Theme"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    className={itemClass(false, expanded)}
                    onClick={() => setOpen((value) => !value)}
                    {...tip('Theme')}
                >
                    <Palette size={20} strokeWidth={1.5} aria-hidden="true" />
                    <span className={itemLabelClass(expanded)}>{`Theme: ${currentLabel}`}</span>
                </button>
            </div>
        </div>
    )
}
