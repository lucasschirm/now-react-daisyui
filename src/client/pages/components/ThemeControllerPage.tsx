import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import { useTheme } from '../../components/ThemeProvider'
import { THEME_LABELS, themes } from '../../themes'

// daisyUI's theme-controller is global by design: its CSS keys off `:root:has(input.theme-controller:checked)`, so any
// theme-controller on the page changes the whole app, not just this demo box. Every input here is controlled by
// useTheme(), so the page, the Theme menu in the sidebar and the saved user preference all stay in step.
export default function ThemeControllerPage(): JSX.Element {
    const { theme, setTheme } = useTheme()

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Theme Controller</h1>
                <p className="text-base-content/70">
                    An input (checkbox, radio or toggle) whose checked state selects a theme. Picking a theme here changes the
                    theme of the whole showcase, the same as the Theme menu in the sidebar, and the choice is saved for the next visit.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/theme-controller/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Theme Controller documentation
                </a>
            </div>

            <DemoSection title="Light and dark toggle" description="A toggle with value dark. Checked means dark, unchecked means light.">
                <label className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        className="theme-controller toggle"
                        value="dark"
                        aria-label="Dark theme"
                        checked={theme === 'dark'}
                        onChange={(event) => setTheme(event.target.checked ? 'dark' : 'light')}
                    />
                    <span>Dark theme is {theme === 'dark' ? 'on' : 'off'}</span>
                </label>
            </DemoSection>

            <DemoSection
                title="Checkbox"
                description="A checkbox with value sand. Checked picks Sand, unchecked picks Light. Like the theme menu, it shows the saved choice: with no saved theme the page already shows Sand, the default, and the checkbox starts unchecked. Sand uses the colours of ServiceNow's Lux (AIUX) Employee Slate experience, so these pages look at home on the new experience."
            >
                <label className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        className="theme-controller checkbox"
                        value="sand"
                        aria-label={THEME_LABELS.sand}
                        checked={theme === 'sand'}
                        onChange={(event) => setTheme(event.target.checked ? 'sand' : 'light')}
                    />
                    <span>Sand is {theme === 'sand' ? 'selected' : 'not selected'}</span>
                </label>
            </DemoSection>

            <DemoSection title="Radio list" description="One radio per theme in the showcase. The group is controlled by the shared theme state.">
                <div className="flex flex-col gap-2">
                    {themes.map((value) => (
                        <label key={value} className="flex items-center gap-3">
                            <input
                                type="radio"
                                name="theme-controller-list"
                                className="theme-controller radio radio-sm"
                                value={value}
                                checked={theme === value}
                                onChange={() => setTheme(value)}
                            />
                            <span>{THEME_LABELS[value]}</span>
                        </label>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Dropdown" description="The same radios inside a dropdown. Clicking a theme keeps the menu open, so the page can be previewed.">
                <div className="dropdown">
                    <div tabIndex={0} role="button" className="btn btn-outline">
                        Theme: {theme ? THEME_LABELS[theme] : 'Default'}
                    </div>
                    <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow-sm">
                        {themes.map((value) => (
                            <li key={value}>
                                <label className="flex items-center gap-3">
                                    <input
                                        type="radio"
                                        name="theme-controller-dropdown"
                                        className="theme-controller radio radio-sm"
                                        value={value}
                                        checked={theme === value}
                                        onChange={() => setTheme(value)}
                                    />
                                    <span>{THEME_LABELS[value]}</span>
                                </label>
                            </li>
                        ))}
                    </ul>
                </div>
            </DemoSection>
        </div>
    )
}
