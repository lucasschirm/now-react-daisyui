import type { JSX, ReactNode } from 'react'
import { SLATE_SECTIONS, type SlateSection, type SlateTrayId } from './nav'
import { SlateIcon } from './icons'

// The desktop and tablet rail. Hidden at 768px and below (the phone menu takes over).
// Collapsed it is 52px wide. Expanded it is 18rem wide, which pushes the content above 1024px and overlays it between
// 769px and 1024px, where the aside stays 52px.

const EASE = 'transition-[width] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none'

const ITEM_BASE =
    'relative flex h-10 items-center rounded-[9999px] text-left text-secondary-content no-underline transition-[background-color,padding,gap] duration-[200ms,250ms,250ms] motion-reduce:transition-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const TIP = 'tooltip tooltip-right'
const TIP_HIDDEN = 'tooltip tooltip-right before:hidden after:hidden'
const TOGGLE_BASE = 'btn btn-ghost btn-circle font-normal'

function classes(...parts: Array<string | false | null | undefined>): string {
    return parts.filter(Boolean).join(' ')
}

type ItemProps = {
    label: string
    icon: ReactNode
    active: boolean
    expanded: boolean
    tipHidden: boolean
}

// The row's label and icon. The label stays in the DOM in both states, so its width and opacity can transition.
function ItemContent({ label, icon, expanded }: { label: string; icon: ReactNode; expanded: boolean }): JSX.Element {
    return (
        <>
            {icon}
            <span
                className={classes(
                    'flex-1 overflow-hidden text-sm leading-5 whitespace-nowrap transition-[opacity,max-width,margin] duration-250 ease-in-out motion-reduce:transition-none',
                    expanded ? 'max-w-full' : 'max-w-0 opacity-0'
                )}
            >
                {label}
            </span>
        </>
    )
}

function itemClass({ active, expanded, tipHidden }: Omit<ItemProps, 'label' | 'icon'>): string {
    return classes(
        ITEM_BASE,
        active && 'bg-secondary',
        expanded ? 'w-full px-2.5 gap-2' : 'w-10 p-2.5 justify-center',
        !expanded && (tipHidden ? TIP_HIDDEN : TIP)
    )
}

export default function SlateSidebar(props: {
    active: SlateSection
    expanded: boolean
    onToggleExpanded: () => void
    onPick: (id: SlateSection) => void
    openTray: SlateTrayId | null
    onToggleTray: (id: SlateTrayId) => void
    chatUnread: boolean
    bellUnread: boolean
    userSlot: ReactNode
}): JSX.Element {
    const { active, expanded, onToggleExpanded, onPick, openTray, onToggleTray, chatUnread, bellUnread, userSlot } = props
    const trayOpen = openTray !== null
    const tipHidden = trayOpen

    const surface = trayOpen ? 'bg-base-300' : 'bg-es-surface'

    return (
        <aside
            className={classes(
                'relative h-full w-[52px] max-[768px]:hidden',
                EASE,
                surface,
                expanded && 'min-[1025px]:w-[18rem]'
            )}
        >
            <nav
                aria-label="Sidebar Navigation"
                className={classes(
                    'absolute inset-y-0 left-0 flex flex-col py-4 px-3 transition-[width] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none',
                    expanded ? 'w-[18rem] overflow-hidden border-r border-es-divider max-[1024px]:z-[9999] max-[1024px]:shadow-md' : 'w-[52px] overflow-visible',
                    surface
                )}
            >
                <div className="flex h-10 items-center shrink-0">
                    <button
                        type="button"
                        aria-label={expanded ? 'Collapse sidebar navigation' : 'Expand sidebar navigation'}
                        aria-expanded={expanded}
                        data-tip={expanded ? 'Collapse' : 'Expand'}
                        className={classes(TOGGLE_BASE, tipHidden ? TIP_HIDDEN : TIP)}
                        onClick={onToggleExpanded}
                    >
                        <SlateIcon name={expanded ? 'menu-close' : 'menu'} />
                    </button>
                </div>
                {expanded && (
                    <span className="absolute left-[60px] top-4 flex h-10 items-center text-base font-semibold whitespace-nowrap">
                        Employee Slate
                    </span>
                )}

                <div
                    role="tablist"
                    aria-label="Sidebar Navigation"
                    className="flex flex-1 flex-col items-start transition-all duration-300 ease-in-out motion-reduce:transition-none"
                >
                    <div className="flex w-full flex-col items-start gap-3 pt-3">
                        {SLATE_SECTIONS.map((section) => {
                            const isActive = section.id === active
                            return (
                                <a
                                    key={section.id}
                                    role="tab"
                                    aria-selected={isActive}
                                    aria-label={section.label}
                                    data-tip={expanded ? undefined : section.label}
                                    href={`?experience=employee-slate&section=${section.id}`}
                                    className={itemClass({ active: isActive, expanded, tipHidden })}
                                    onClick={(event) => {
                                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                                        event.preventDefault()
                                        onPick(section.id)
                                    }}
                                >
                                    <ItemContent
                                        label={section.label}
                                        icon={<SlateIcon name={section.icon} filled={isActive} />}
                                        expanded={expanded}
                                    />
                                </a>
                            )
                        })}
                        <div className="h-px self-stretch mx-2 bg-es-divider" />
                        <TrayToggle
                            id="chat"
                            label="Chat history"
                            icon="chat"
                            open={openTray === 'chat'}
                            dot={chatUnread}
                            expanded={expanded}
                            tipHidden={tipHidden}
                            onToggle={onToggleTray}
                        />
                    </div>

                    <div className="mt-auto flex w-full flex-col items-start gap-2">
                        <TrayToggle
                            id="notifications"
                            label="Notifications"
                            icon="bell"
                            open={openTray === 'notifications'}
                            dot={bellUnread}
                            expanded={expanded}
                            tipHidden={tipHidden}
                            onToggle={onToggleTray}
                        />
                    </div>
                </div>

                <div className="flex w-full flex-col items-start pt-2">{userSlot}</div>
            </nav>
        </aside>
    )
}

function TrayToggle(props: {
    id: SlateTrayId
    label: string
    icon: 'chat' | 'bell'
    open: boolean
    dot: boolean
    expanded: boolean
    tipHidden: boolean
    onToggle: (id: SlateTrayId) => void
}): JSX.Element {
    const { id, label, icon, open, dot, expanded, tipHidden, onToggle } = props
    return (
        <button
            type="button"
            role="tab"
            aria-expanded={open}
            aria-label={label}
            data-tip={expanded ? undefined : label}
            className={itemClass({ active: open, expanded, tipHidden })}
            onClick={() => onToggle(id)}
        >
            <ItemContent label={label} icon={<SlateIcon name={icon} filled={false} />} expanded={expanded} />
            {dot && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-error" />}
        </button>
    )
}
