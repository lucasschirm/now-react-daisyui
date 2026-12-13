import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import { useRouteParam, setRouteParams } from '../../hooks/useRouteParam'
import { readStored, writeStored } from './storage'
import { SlateIcon } from './icons'
import { parseSection, SLATE_SECTIONS, type SlateSection, type SlateTrayId } from './nav'
import SlateMobileMenu from './SlateMobileMenu'
import SlateShell from './SlateShell'
import SlateSidebar from './SlateSidebar'

const SIDEBAR_KEY = 'slate-sidebar-expanded'
const SCHEME_KEY = 'slate-color-scheme'

// The stored scheme wins. Without one, the browser's preference decides.
function initialScheme(): 'light' | 'dark' {
    const stored = readStored(SCHEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// The experience page: the state (section, rail, scheme) and the placeholder section content.
export default function EmployeeSlatePage(): JSX.Element {
    const [sectionParam] = useRouteParam('section')
    const section = parseSection(sectionParam)
    const label = SLATE_SECTIONS.find((entry) => entry.id === section)?.label ?? 'Home'

    const [expanded, setExpanded] = useState(() => readStored(SIDEBAR_KEY) === '1')
    const [scheme] = useState(initialScheme)
    const [openTray, setOpenTray] = useState<SlateTrayId | null>(null)

    useEffect(() => {
        writeStored(SIDEBAR_KEY, expanded ? '1' : '0')
    }, [expanded])

    function pick(id: SlateSection) {
        setRouteParams({ section: id })
        // At 1024px and below the expanded rail overlays the content, so it closes after a pick.
        if (window.matchMedia('(max-width: 1024px)').matches) setExpanded(false)
    }

    function toggleTray(id: SlateTrayId) {
        setOpenTray((current) => (current === id ? null : id))
    }

    return (
        <SlateShell
            scheme={scheme}
            sidebar={
                <SlateSidebar
                    active={section}
                    expanded={expanded}
                    onToggleExpanded={() => setExpanded((value) => !value)}
                    onPick={pick}
                    openTray={openTray}
                    onToggleTray={toggleTray}
                    chatUnread={false}
                    bellUnread={false}
                    userSlot={
                        <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
                            <SlateIcon name="user" />
                        </span>
                    }
                />
            }
            mobileMenu={
                <SlateMobileMenu active={section} onPick={pick} onOpenChat={() => setOpenTray('chat')} />
            }
            tray={null}
            showBack={section !== 'home'}
            onBack={() => setRouteParams({ section: null })}
            pageKey={section}
        >
            <h1 className="text-3xl font-normal">{label}</h1>
        </SlateShell>
    )
}
