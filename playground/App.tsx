import { useEffect, useId, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import ComponentView from './shell/ComponentView'
import HomeView from './shell/HomeView'
import NotFound from './shell/NotFound'
import PlaygroundLink from './shell/PlaygroundLink'
import Sidebar from './shell/Sidebar'
import TemplateView from './shell/TemplateView'
import ThemeSelect from './shell/ThemeSelect'
import { components } from './registry'
import { useQueryParam } from './routing'
import { templates } from './templates'
import { ThemeProvider } from './theme'

const SITE_TITLE = 'daisyUI playground'

export default function App(): JSX.Element {
    return (
        <ThemeProvider>
            <Shell />
        </ThemeProvider>
    )
}

// `fill` is set for a template whose page fills the screen (see templates.ts); every other view leaves the layout as it was.
type Resolved = { title: string; content: ReactNode; found: boolean; fill?: boolean }

// Picks what the URL shows. A stale component, variation or template slug is not found, never a silent fallback. So is a
// URL that names both a template and a component.
function resolve(componentSlug: string | null, variationSlug: string | null, templateSlug: string | null): Resolved {
    if (templateSlug !== null) {
        const template = templates.find((item) => item.slug === templateSlug)
        if (template === undefined || componentSlug !== null || variationSlug !== null) return notFound()
        return {
            title: `${template.name} · ${SITE_TITLE}`,
            content: <TemplateView key={template.slug} template={template} />,
            found: true,
            fill: template.fill === true,
        }
    }
    if (componentSlug === null) {
        if (variationSlug === null) return { title: SITE_TITLE, content: <HomeView />, found: true }
        return notFound()
    }
    const component = components.find((item) => item.slug === componentSlug)
    if (component === undefined) return notFound()
    if (variationSlug === null) {
        return { title: `${component.name} · ${SITE_TITLE}`, content: <ComponentView component={component} variation={null} />, found: true }
    }
    const variation = component.variations.find((item) => item.slug === variationSlug)
    if (variation === undefined) return notFound()
    return {
        title: `${component.name} · ${variation.name} · ${SITE_TITLE}`,
        content: <ComponentView component={component} variation={variation} />,
        found: true,
    }
}

function notFound(): Resolved {
    return { title: `Not found · ${SITE_TITLE}`, content: <NotFound />, found: false }
}

function Shell(): JSX.Element {
    const componentSlug = useQueryParam('component')
    const variationSlug = useQueryParam('variation')
    const templateSlug = useQueryParam('template')
    const drawerId = useId()
    const navId = useId()
    const menuRef = useRef<HTMLButtonElement>(null)
    const drawerSideRef = useRef<HTMLDivElement>(null)
    const [drawerOpen, setDrawerOpen] = useState(false)
    const { title, content, found, fill = false } = resolve(componentSlug, variationSlug, templateSlug)

    useEffect(() => {
        document.title = title
    }, [title])

    // Opening the drawer moves focus to the first link in the sidebar. daisyUI fades and slides the drawer in with a
    // transition that starts after a short delay, and the drawer stays visibility:hidden until it starts, so focus
    // waits for the drawer's own animations to finish.
    useEffect(() => {
        const side = drawerSideRef.current
        if (!drawerOpen || side === null) return
        let cancelled = false
        const finished = side.getAnimations().map((animation) => animation.finished.catch(() => undefined))
        void Promise.all(finished).then(() => {
            if (!cancelled) side.querySelector('a')?.focus()
        })
        return () => {
            cancelled = true
        }
    }, [drawerOpen])

    // While the drawer is open, Escape closes it and returns focus to the Menu button that opened it.
    useEffect(() => {
        if (!drawerOpen) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            setDrawerOpen(false)
            menuRef.current?.focus()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [drawerOpen])

    return (
        <div className="drawer lg:drawer-open">
            {/* The checkbox is what daisyUI's CSS opens the drawer with. The Menu button and Escape drive it, so it is
                kept out of the tab order and the accessibility tree. */}
            <input
                id={drawerId}
                type="checkbox"
                className="drawer-toggle"
                tabIndex={-1}
                aria-hidden="true"
                checked={drawerOpen}
                onChange={(event) => setDrawerOpen(event.target.checked)}
            />
            <div className={fill ? 'drawer-content flex h-dvh min-h-[40rem] flex-col' : 'drawer-content flex min-h-screen flex-col'}>
                <header className="navbar border-b border-base-300 bg-base-100">
                    <div className="navbar-start gap-2">
                        <button
                            ref={menuRef}
                            type="button"
                            className="btn btn-ghost lg:hidden"
                            aria-expanded={drawerOpen}
                            aria-controls={navId}
                            data-playground-menu-toggle=""
                            onClick={() => setDrawerOpen(true)}
                        >
                            Menu
                        </button>
                        <PlaygroundLink component={null} className="px-2 text-lg font-bold">
                            {SITE_TITLE}
                        </PlaygroundLink>
                    </div>
                    <div className="navbar-end">
                        <ThemeSelect />
                    </div>
                </header>
                <main className={fill ? 'flex min-h-0 flex-1 flex-col p-6' : 'p-6'}>{content}</main>
            </div>
            {/* A not-found address marks no link as the current page. */}
            <div className="drawer-side" ref={drawerSideRef}>
                <label htmlFor={drawerId} aria-label="Close navigation" className="drawer-overlay" />
                <Sidebar
                    id={navId}
                    component={found ? componentSlug : null}
                    variation={found ? variationSlug : null}
                    template={found ? templateSlug : null}
                    onNavigate={() => setDrawerOpen(false)}
                />
            </div>
        </div>
    )
}
