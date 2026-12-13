import { Fragment, useEffect } from 'react'
import type { JSX } from 'react'
import RouteLink from './components/RouteLink'
import { useTheme } from './components/ThemeProvider'
import { useRouteParam } from './hooks/useRouteParam'
import HomePage from './pages/HomePage'
import { categories, components } from './registry'
import { themes } from './themes'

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
                                aria-label={value.charAt(0).toUpperCase() + value.slice(1)}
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
    const active = components.find((entry) => entry.slug === slug)
    const ActivePage = active ? active.Page : HomePage
    const title = active ? `${active.name} · ${SITE_TITLE}` : SITE_TITLE

    useEffect(() => {
        document.title = title
    }, [title])

    return (
        <div className="drawer lg:drawer-open">
            <input id="showcase-drawer" type="checkbox" className="drawer-toggle" />
            <div className="drawer-content flex min-h-screen flex-col">
                <div className="navbar bg-base-200 sticky top-0 z-10 gap-2">
                    <div className="navbar-start">
                        <label htmlFor="showcase-drawer" aria-label="Open sidebar" className="btn btn-square btn-ghost lg:hidden">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </label>
                    </div>
                    <div className="navbar-center">
                        <RouteLink component={null} className="btn btn-ghost text-lg font-bold">
                            {SITE_TITLE}
                        </RouteLink>
                    </div>
                    <div className="navbar-end">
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
                        {categories.map((category) => (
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
