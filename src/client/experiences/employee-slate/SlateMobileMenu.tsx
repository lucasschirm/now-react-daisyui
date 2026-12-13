import { useEffect, useState } from 'react'
import type { JSX, MouseEvent } from 'react'
import { SlateIcon } from './icons'
import { SLATE_SECTIONS, type SlateSection } from './nav'

// The phone (768px and below) top bar and its menu. The rail is hidden at this width. The menu opens and closes at
// once, with no transition. It closes on a pick, a click on the overlay, the close button, Escape, or a resize past 768px.
const MENU_ITEM = 'flex items-center gap-4 rounded-3xl p-4 text-base transition-colors duration-200 motion-reduce:transition-none hover:bg-secondary'
const MENU_ITEM_ACTIVE = 'flex items-center gap-4 rounded-3xl p-4 text-base transition-colors duration-200 motion-reduce:transition-none hover:bg-secondary bg-secondary'

export default function SlateMobileMenu(props: {
    active: SlateSection
    onPick: (id: SlateSection) => void
    onOpenChat: () => void
}): JSX.Element {
    const { active, onPick, onOpenChat } = props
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
                    <SlateIcon name="menu" />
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
                    <div className="flex h-full w-4/5 flex-col overflow-y-auto bg-es-surface p-4">
                        <div className="mb-4 flex items-center px-4 py-3">
                            <button
                                type="button"
                                aria-label="Close menu"
                                data-tip="Close"
                                className="btn btn-ghost btn-circle h-11 tooltip tooltip-bottom"
                                onClick={() => setOpen(false)}
                            >
                                <SlateIcon name="menu-close" />
                            </button>
                            <span className="ml-2 text-base font-semibold whitespace-nowrap">Employee Slate</span>
                        </div>
                        <div className="flex flex-1 flex-col gap-2">
                            {SLATE_SECTIONS.map((section) => {
                                const isActive = section.id === active
                                return (
                                    <button
                                        key={section.id}
                                        type="button"
                                        className={isActive ? MENU_ITEM_ACTIVE : MENU_ITEM}
                                        onClick={() => {
                                            setOpen(false)
                                            onPick(section.id)
                                        }}
                                    >
                                        <SlateIcon name={section.icon} filled={isActive} />
                                        {section.label}
                                    </button>
                                )
                            })}
                            <div className="my-2 h-px bg-secondary" />
                            <button
                                type="button"
                                className={MENU_ITEM}
                                onClick={() => {
                                    setOpen(false)
                                    onOpenChat()
                                }}
                            >
                                <SlateIcon name="chat" />
                                Chat history
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
