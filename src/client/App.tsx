import { Fragment, useEffect, useState } from 'react'
import type { JSX } from 'react'
import RouteLink from './components/RouteLink'
import { useTheme } from './components/ThemeProvider'
import { PAGE_PATH, useRouteParam } from './hooks/useRouteParam'
import HomePage from './pages/HomePage'
import EmployeeSlatePage from './experiences/employee-slate/EmployeeSlatePage'
import { categories, components } from './registry'
import { THEME_LABELS, themes } from './themes'
import type { CustomEventWithFireTop } from './types/polaris'

const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'

// The theme switcher is a daisyUI dropdown of theme-controller radios. The radios are controlled by
// the shared theme state, so every theme-controller on the page stays in sync.
function ThemeSwitcher(): JSX.Element {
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

export default function App(): JSX.Element {
    const [slug] = useRouteParam('component')
    // An experience replaces the whole showcase shell. See docs/employee-slate-experience.md.
    const [experience] = useRouteParam('experience')
    const inExperience = experience === 'employee-slate'
    const active = components.find((entry) => entry.slug === slug)
    const ActivePage = active ? active.Page : HomePage
    const title = inExperience
        ? `Employee Slate · ${SITE_TITLE}`
        : active
          ? `${active.name} · ${SITE_TITLE}`
          : SITE_TITLE
    // Controlled, so a sidebar pick can close the drawer on narrow screens.
    const [drawerOpen, setDrawerOpen] = useState(false)

    useEffect(() => {
        document.title = title
        // Inside Polaris (an iframe), tell the parent the new permalink. The title is current here, after the render.
        const ce = window.CustomEvent as CustomEventWithFireTop | undefined
        if (window.self !== window.top && ce?.fireTop) {
            ce.fireTop('magellanNavigator.permalink.set', {
                relativePath: PAGE_PATH + window.location.search,
                title,
            })
        }
    }, [title, slug])

    useEffect(() => {
        setDrawerOpen(false)
    }, [slug])

    // Hooks above, so this early return does not skip any.
    if (inExperience) return <EmployeeSlatePage />

    const visibleCategories = categories.filter((category) =>
        components.some((entry) => entry.category === category)
    )

    return (
        <div className="drawer lg:drawer-open">
            <input
                id="showcase-drawer"
                type="checkbox"
                className="drawer-toggle"
                checked={drawerOpen}
                onChange={(event) => setDrawerOpen(event.target.checked)}
            />
            <div className="drawer-content flex min-h-screen flex-col">
                <div className="navbar bg-base-200 sticky top-0 z-10 gap-2">
                    {/* Below lg the start and end groups size to their content and the title takes the rest, truncated.
                        From lg the groups split the bar 50/50 and the title is centered, as before. */}
                    <div className="navbar-start w-auto shrink-0 lg:w-1/2 lg:shrink">
                        <label htmlFor="showcase-drawer" aria-label="Open sidebar" className="btn btn-square btn-ghost lg:hidden">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </label>
                    </div>
                    <div className="navbar-center min-w-0 shrink lg:shrink-0">
                        <RouteLink component={null} className="btn btn-ghost min-w-0 max-w-full text-lg font-bold">
                            <span className="truncate">{SITE_TITLE}</span>
                        </RouteLink>
                    </div>
                    <div className="navbar-end w-auto shrink-0 lg:w-1/2 lg:shrink">
                        <ThemeSwitcher />
                    </div>
                </div>
                <main className="p-4 lg:p-8">
                    <ActivePage />
                </main>
            </div>
            <div className="drawer-side">
                <label htmlFor="showcase-drawer" aria-label="Close sidebar" className="drawer-overlay"></label>
                <aside className="bg-base-200 min-h-full w-64 p-4">
                    <ul className="menu w-full">
                        {visibleCategories.map((category) => (
                            <Fragment key={category}>
                                <li className="menu-title">{category}</li>
                                {components
                                    .filter((entry) => entry.category === category)
                                    .map((entry) => (
                                        <li key={entry.slug}>
                                            <RouteLink
                                                component={entry.slug}
                                                className={entry.slug === slug ? 'menu-active' : undefined}
                                            >
                                                {entry.name}
                                            </RouteLink>
                                        </li>
                                    ))}
                            </Fragment>
                        ))}
                    </ul>
                </aside>
            </div>
        </div>
    )
}
