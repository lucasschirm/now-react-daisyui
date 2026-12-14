import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import { PAGE_PATH, useRouteParam } from './hooks/useRouteParam'
import HomePage from './pages/HomePage'
import { components } from './registry'
import type { CustomEventWithFireTop } from './types/polaris'
import MobileMenu from './components/shell/MobileMenu'
import Shell from './components/shell/Shell'
import Sidebar from './components/shell/Sidebar'
import ThemeSwitcher from './components/shell/ThemeSwitcher'
import { readStored, writeStored } from './components/shell/storage'

const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'
// The rail's expanded state. '1' is expanded, anything else is collapsed (the default).
const SIDEBAR_KEY = 'showcase-sidebar-expanded'

export default function App(): JSX.Element {
    const [slug] = useRouteParam('component')
    const active = components.find((entry) => entry.slug === slug)
    const activeSlug = active ? active.slug : null
    const ActivePage = active ? active.Page : HomePage
    const title = active ? `${active.name} · ${SITE_TITLE}` : SITE_TITLE
    const [expanded, setExpanded] = useState(() => readStored(SIDEBAR_KEY) === '1')

    useEffect(() => {
        writeStored(SIDEBAR_KEY, expanded ? '1' : '0')
    }, [expanded])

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

    // At 1024px and below the expanded rail overlays the content, so it closes after a page is picked.
    function collapseAfterPick() {
        if (window.matchMedia('(max-width: 1024px)').matches) setExpanded(false)
    }

    return (
        <Shell
            pageKey={activeSlug ?? ''}
            header={<ThemeSwitcher />}
            sidebar={
                <Sidebar
                    activeSlug={activeSlug}
                    expanded={expanded}
                    onToggleExpanded={() => setExpanded((value) => !value)}
                    onNavigate={collapseAfterPick}
                />
            }
            mobileMenu={<MobileMenu activeSlug={activeSlug} />}
        >
            <ActivePage />
        </Shell>
    )
}
