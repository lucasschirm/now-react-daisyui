import { Fragment, useEffect, useState } from 'react'
import type { JSX, MouseEvent, ReactNode } from 'react'
import { House, Menu, X } from 'lucide-react'
import RouteLink from '../RouteLink'
import { PAGE_GROUPS } from './Sidebar'

// The phone (768px and below) top bar and its menu. The rail is hidden at this width. The menu opens and closes at once,
// with no transition. It closes on a pick, a click on the overlay, the close button, Escape, or a resize past 768px.
const MENU_ITEM = 'flex items-center gap-4 rounded-3xl p-4 text-base transition-colors duration-200 motion-reduce:transition-none hover:bg-secondary'
const MENU_ITEM_ACTIVE = `${MENU_ITEM} bg-secondary`

// One page in the menu. A pick navigates in-app (RouteLink) and then closes the menu.
function MenuLink(props: {
    component: string | null
    active: boolean
    onNavigate: () => void
    children: ReactNode
    icon: ReactNode
}): JSX.Element {
    const { component, active, onNavigate, children, icon } = props
    return (
        <RouteLink
            component={component}
            className={active ? MENU_ITEM_ACTIVE : MENU_ITEM}
            aria-current={active ? 'page' : undefined}
            onNavigate={onNavigate}
        >
            {icon}
            {children}
        </RouteLink>
    )
}

export default function MobileMenu(props: { activeSlug: string | null; footer?: ReactNode }): JSX.Element {
    const { activeSlug, footer } = props
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!open) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [open])

    useEffect(() => {
        const query = window.matchMedia('(max-width: 768px)')
        const onChange = () => {
            if (!query.matches) setOpen(false)
        }
        query.addEventListener('change', onChange)
        return () => query.removeEventListener('change', onChange)
    }, [])

    // A click on the dimmed area outside the panel closes the menu. Clicks inside the panel bubble here too, so they are ignored.
    function onOverlayClick(event: MouseEvent<HTMLDivElement>) {
        if (event.target === event.currentTarget) setOpen(false)
    }

    const close = () => setOpen(false)

    return (
        <div className="min-[769px]:hidden">
            <div className="absolute inset-x-0 top-0 z-[3] flex h-16 px-4 py-3">
                <button
                    type="button"
                    aria-label="Expand Menu"
                    data-tip="Open"
                    className="btn btn-ghost btn-circle tooltip tooltip-bottom"
                    onClick={() => setOpen(true)}
                >
                    <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
            </div>

            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Navigation"
                    className="fixed inset-0 z-[9999] flex flex-col bg-black/40 backdrop-blur-[2px]"
                    onClick={onOverlayClick}
                >
                    <div className="flex h-full w-4/5 flex-col bg-es-surface p-4">
                        <div className="mb-4 flex shrink-0 items-center px-4 py-3">
                            <button
                                type="button"
                                aria-label="Close menu"
                                data-tip="Close"
                                className="btn btn-ghost btn-circle h-11 tooltip tooltip-bottom"
                                onClick={close}
                            >
                                <X size={20} strokeWidth={1.5} aria-hidden="true" />
                            </button>
                            <span className="ml-2 text-base font-semibold whitespace-nowrap">Components showcase</span>
                        </div>
                        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
                            <MenuLink
                                component={null}
                                active={activeSlug === null}
                                onNavigate={close}
                                icon={<House size={20} strokeWidth={activeSlug === null ? 2 : 1.5} aria-hidden="true" />}
                            >
                                Home
                            </MenuLink>
                            {PAGE_GROUPS.map(({ category, entries }) => (
                                <Fragment key={category}>
                                    <div className="px-4 pt-3 text-xs font-medium text-base-content/60">{category}</div>
                                    {entries.map((entry) => {
                                        const active = entry.slug === activeSlug
                                        return (
                                            <MenuLink
                                                key={entry.slug}
                                                component={entry.slug}
                                                active={active}
                                                onNavigate={close}
                                                icon={<entry.icon size={20} strokeWidth={active ? 2 : 1.5} aria-hidden="true" />}
                                            >
                                                {entry.name}
                                            </MenuLink>
                                        )
                                    })}
                                </Fragment>
                            ))}
                        </div>
                        {footer && <div className="shrink-0 pt-2">{footer}</div>}
                    </div>
                </div>
            )}
        </div>
    )
}
