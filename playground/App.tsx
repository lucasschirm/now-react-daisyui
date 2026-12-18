import { useEffect, useId, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import ComponentView from './shell/ComponentView'
import HomeView from './shell/HomeView'
import NotFound from './shell/NotFound'
import PlaygroundLink from './shell/PlaygroundLink'
import Sidebar from './shell/Sidebar'
import ThemeSelect from './shell/ThemeSelect'
import { components } from './registry'
import { useQueryParam } from './routing'
import { ThemeProvider } from './theme'

const SITE_TITLE = 'daisyUI playground'

export default function App(): JSX.Element {
    return (
        <ThemeProvider>
            <Shell />
        </ThemeProvider>
    )
}

type Resolved = { title: string; content: ReactNode }

// Picks what the URL shows. A stale component or variation slug is not found, never a silent fallback.
function resolve(componentSlug: string | null, variationSlug: string | null): Resolved {
    if (componentSlug === null) {
        if (variationSlug === null) return { title: SITE_TITLE, content: <HomeView /> }
        return notFound()
    }
    const component = components.find((item) => item.slug === componentSlug)
    if (component === undefined) return notFound()
    if (variationSlug === null) {
        return { title: `${component.name} · ${SITE_TITLE}`, content: <ComponentView component={component} variation={null} /> }
    }
    const variation = component.variations.find((item) => item.slug === variationSlug)
    if (variation === undefined) return notFound()
    return {
        title: `${component.name} · ${variation.name} · ${SITE_TITLE}`,
        content: <ComponentView component={component} variation={variation} />,
    }
}

function notFound(): Resolved {
    return { title: `Not found · ${SITE_TITLE}`, content: <NotFound /> }
}

function Shell(): JSX.Element {
    const componentSlug = useQueryParam('component')
    const variationSlug = useQueryParam('variation')
    const drawerId = useId()
    const [drawerOpen, setDrawerOpen] = useState(false)
    const { title, content } = resolve(componentSlug, variationSlug)

    useEffect(() => {
        document.title = title
    }, [title])

    return (
        <div className="drawer lg:drawer-open">
            <input
                id={drawerId}
                type="checkbox"
                className="drawer-toggle"
                checked={drawerOpen}
                onChange={(event) => setDrawerOpen(event.target.checked)}
            />
            <div className="drawer-content flex min-h-screen flex-col">
                <header className="navbar border-b border-base-300 bg-base-100">
                    <div className="navbar-start gap-2">
                        <label htmlFor={drawerId} className="btn btn-ghost lg:hidden" data-playground-menu-toggle="">
                            Menu
                        </label>
                        <PlaygroundLink component={null} className="px-2 text-lg font-bold">
                            {SITE_TITLE}
                        </PlaygroundLink>
                    </div>
                    <div className="navbar-end">
                        <ThemeSelect />
                    </div>
                </header>
                <main className="p-6">{content}</main>
            </div>
            <div className="drawer-side">
                <label htmlFor={drawerId} aria-label="Close navigation" className="drawer-overlay" />
                <Sidebar component={componentSlug} variation={variationSlug} onNavigate={() => setDrawerOpen(false)} />
            </div>
        </div>
    )
}
