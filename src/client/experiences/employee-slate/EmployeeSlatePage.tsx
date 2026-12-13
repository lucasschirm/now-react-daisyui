import { useEffect, useState } from 'react'
import type { JSX } from 'react'
import { useRouteParam, setRouteParams } from '../../hooks/useRouteParam'
import { readStored, writeStored } from './storage'
import { parseSection, type SlateSection, type SlateTrayId } from './nav'
import { NOTIFICATIONS, type SlateNotification } from './data'
import CanvasSection from './sections/CanvasSection'
import FloatingAskBar from './sections/FloatingAskBar'
import HomeSection from './sections/HomeSection'
import InboxSection from './sections/InboxSection'
import OrgChartSection from './sections/OrgChartSection'
import SlateMobileMenu from './SlateMobileMenu'
import SlateShell from './SlateShell'
import SlateSidebar from './SlateSidebar'
import SlateTray from './SlateTray'
import SlateUserMenu from './SlateUserMenu'

const SIDEBAR_KEY = 'slate-sidebar-expanded'
const SCHEME_KEY = 'slate-color-scheme'

// The stored scheme wins. Without one, the browser's preference decides.
function initialScheme(): 'light' | 'dark' {
    const stored = readStored(SCHEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// The experience page: the state (section, rail, trays, scheme, the last question) and the section content.
export default function EmployeeSlatePage(): JSX.Element {
    const [sectionParam] = useRouteParam('section')
    const section = parseSection(sectionParam)

    const [expanded, setExpanded] = useState(() => readStored(SIDEBAR_KEY) === '1')
    const [scheme, setScheme] = useState(initialScheme)
    const [openTray, setOpenTray] = useState<SlateTrayId | null>(null)
    const [chatUnread, setChatUnread] = useState(true)
    const [notifications, setNotifications] = useState<SlateNotification[]>(NOTIFICATIONS)
    const [question, setQuestion] = useState<string | null>(null)
    const bellUnread = notifications.some((item) => item.unread)

    useEffect(() => {
        writeStored(SIDEBAR_KEY, expanded ? '1' : '0')
    }, [expanded])

    function pick(id: SlateSection) {
        setRouteParams({ section: id })
        setOpenTray(null)
        // At 1024px and below the expanded rail overlays the content, so it closes after a pick.
        if (window.matchMedia('(max-width: 1024px)').matches) setExpanded(false)
    }

    function toggleTray(id: SlateTrayId) {
        setOpenTray((current) => (current === id ? null : id))
        if (id === 'chat') setChatUnread(false)
    }

    function openChat() {
        setOpenTray('chat')
        setChatUnread(false)
    }

    function toggleScheme() {
        const next = scheme === 'dark' ? 'light' : 'dark'
        setScheme(next)
        writeStored(SCHEME_KEY, next)
    }

    // Asking from any page echoes the question on Home.
    function ask(text: string) {
        setQuestion(text)
        setRouteParams({ section: 'home' })
    }

    function renderSection(): JSX.Element {
        switch (section) {
            case 'home':
                return <HomeSection question={question} onAsk={ask} />
            case 'canvas':
                return <CanvasSection />
            case 'inbox':
                return <InboxSection />
            case 'orgchart':
                return <OrgChartSection />
        }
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
                    chatUnread={chatUnread}
                    bellUnread={bellUnread}
                    userSlot={
                        <SlateUserMenu
                            expanded={expanded}
                            scheme={scheme}
                            onToggleScheme={toggleScheme}
                            onExit={() => setRouteParams({ experience: null, section: null })}
                        />
                    }
                />
            }
            mobileMenu={<SlateMobileMenu active={section} onPick={pick} onOpenChat={openChat} />}
            tray={
                <SlateTray
                    id={openTray}
                    railWidth={expanded ? 288 : 52}
                    onClose={() => setOpenTray(null)}
                    notifications={notifications}
                    onMarkAllRead={() => setNotifications((items) => items.map((item) => ({ ...item, unread: false })))}
                    onNewChat={() => undefined}
                />
            }
            // All four sections are top-level rail destinations, so none shows Back (as in the capture). The button is
            // kept as invisible. The showBack prop and onBack serve future drill-down pages.
            showBack={false}
            onBack={() => window.history.back()}
            pageKey={section}
            overlay={section === 'home' ? null : <FloatingAskBar onAsk={ask} />}
        >
            {/* Pages other than Home leave room under the floating ask bar. */}
            <div className={section === 'home' ? undefined : 'pb-28'}>{renderSection()}</div>
        </SlateShell>
    )
}
