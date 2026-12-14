import { Fragment, useEffect, useRef } from 'react'
import type { JSX } from 'react'
import type { LucideIcon } from 'lucide-react'
import { House } from 'lucide-react'
import RouteLink from '../RouteLink'
import ToggleIcon from './ToggleIcon'
import ThemeControls from './ThemeControls'
import { useRailTooltip, type TooltipBindings } from './RailTooltip'
import { classes, itemClass, itemLabelClass } from './railItem'
import { categories, components, type Category, type ComponentEntry } from '../../registry'

// The desktop and tablet rail (see docs/showcase-shell.md). Hidden at 768px and below, where the phone menu takes over.
// Collapsed it is 52px wide. Expanded it is 18rem wide: above 1024px it pushes the content, and from 769px to 1024px it
// overlays the content (the aside stays 52px).

const EASE = 'transition-[width] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none'

const TOGGLE_BASE = 'btn btn-ghost btn-circle font-normal'

// The pages in the rail's order: the categories in registry order, each with its pages. Only categories with a page show.
export const PAGE_GROUPS: ReadonlyArray<{ category: Category; entries: ComponentEntry[] }> = categories
    .map((category) => ({ category, entries: components.filter((entry) => entry.category === category) }))
    .filter((group) => group.entries.length > 0)

// Scrolls the rail's own region (never the page) just enough to show the active item.
function bringActiveIntoView(scroller: HTMLElement): void {
    const item = scroller.querySelector<HTMLElement>('[aria-current="page"]')
    if (!item) return
    const box = scroller.getBoundingClientRect()
    const row = item.getBoundingClientRect()
    if (row.top < box.top) scroller.scrollTop -= box.top - row.top
    else if (row.bottom > box.bottom) scroller.scrollTop += row.bottom - box.bottom
}

// One page link. The label stays in the DOM in both states, so its width and opacity can transition. The tooltip is
// the rail's single RailTooltip (its bindings come from the caller), shown only while collapsed.
function RailLink(props: {
    component: string | null
    label: string
    icon: LucideIcon
    active: boolean
    expanded: boolean
    onNavigate: () => void
    tip: TooltipBindings
}): JSX.Element {
    const { component, label, icon: Icon, active, expanded, onNavigate, tip } = props
    return (
        <RouteLink
            component={component}
            className={itemClass(active, expanded)}
            aria-current={active ? 'page' : undefined}
            onNavigate={onNavigate}
            {...tip}
        >
            <Icon size={20} strokeWidth={active ? 2 : 1.5} aria-hidden="true" />
            <span className={itemLabelClass(expanded)}>{label}</span>
        </RouteLink>
    )
}

export default function Sidebar(props: {
    activeSlug: string | null
    expanded: boolean
    onToggleExpanded: () => void
    onNavigate: () => void
}): JSX.Element {
    const { activeSlug, expanded, onToggleExpanded, onNavigate } = props
    const scrollRef = useRef<HTMLDivElement>(null)
    const rail = useRailTooltip(!expanded)

    // Set once the user scrolls the rail (wheel, touch or a key), so a later resize does not move it back.
    const userScrolled = useRef(false)

    // On load and on every page change, the active item is brought into the scrolling middle section.
    useEffect(() => {
        userScrolled.current = false
        const scroller = scrollRef.current
        if (scroller) bringActiveIntoView(scroller)
    }, [activeSlug])

    // The first pass can run before the rail is styled. On the instance the generated CSS is served from /uxta/ and can apply
    // after React's first render, so the rail is not yet a fixed-height scroll box and the pass does nothing. Each time the
    // scroll region changes size, the pass runs again, until the user scrolls the rail. See docs/e2e.md and docs/showcase-shell.md.
    useEffect(() => {
        const scroller = scrollRef.current
        if (!scroller) return
        const markUserScrolled = () => {
            userScrolled.current = true
        }
        const events = ['wheel', 'touchmove', 'keydown'] as const
        for (const name of events) scroller.addEventListener(name, markUserScrolled, { passive: true })
        const observer = new ResizeObserver(() => {
            if (!userScrolled.current) bringActiveIntoView(scroller)
        })
        observer.observe(scroller)
        return () => {
            observer.disconnect()
            for (const name of events) scroller.removeEventListener(name, markUserScrolled)
        }
    }, [])

    return (
        <aside className={classes('relative h-full w-[52px] max-[768px]:hidden', EASE, 'bg-es-surface', expanded && 'min-[1025px]:w-[18rem]')}>
            <nav
                aria-label="Sidebar Navigation"
                className={classes(
                    'absolute inset-y-0 left-0 flex flex-col py-4 transition-[width] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none bg-es-surface',
                    expanded ? 'w-[18rem] overflow-hidden border-r border-es-divider max-[1024px]:z-[9999] max-[1024px]:shadow-md' : 'w-[52px] overflow-visible'
                )}
            >
                <div className="flex h-10 shrink-0 items-center px-3">
                    <button
                        type="button"
                        aria-label={expanded ? 'Collapse sidebar navigation' : 'Expand sidebar navigation'}
                        aria-expanded={expanded}
                        className={TOGGLE_BASE}
                        onClick={onToggleExpanded}
                        {...rail.bind(expanded ? 'Collapse' : 'Expand')}
                    >
                        <ToggleIcon name={expanded ? 'menu-close' : 'menu'} />
                    </button>
                    {expanded && (
                        <span className="absolute left-[60px] top-4 flex h-10 items-center text-base font-semibold whitespace-nowrap">
                            Components showcase
                        </span>
                    )}
                </div>

                <div ref={scrollRef} data-rail-scroll className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="flex w-full flex-col items-start gap-3 pt-3">
                        <RailLink
                            component={null}
                            label="Home"
                            icon={House}
                            active={activeSlug === null}
                            expanded={expanded}
                            onNavigate={onNavigate}
                            tip={rail.bind('Home')}
                        />
                        {PAGE_GROUPS.map(({ category, entries }) => (
                            <Fragment key={category}>
                                <div data-group={category} className="flex w-full flex-col items-start pt-1">
                                    <div className="h-px w-11/12 mx-2 bg-es-divider" />
                                    <div className="flex h-6 w-full items-center px-2.5">
                                        <span
                                            className={classes(
                                                'overflow-hidden whitespace-nowrap text-xs font-medium text-base-content/60 transition-[opacity,max-width] duration-250 ease-in-out motion-reduce:transition-none',
                                                expanded ? 'max-w-full opacity-100' : 'max-w-0 opacity-0'
                                            )}
                                        >
                                            {category}
                                        </span>
                                    </div>
                                </div>
                                {entries.map((entry) => (
                                    <RailLink
                                        key={entry.slug}
                                        component={entry.slug}
                                        label={entry.name}
                                        icon={entry.icon}
                                        active={entry.slug === activeSlug}
                                        expanded={expanded}
                                        onNavigate={onNavigate}
                                        tip={rail.bind(entry.name)}
                                    />
                                ))}
                            </Fragment>
                        ))}
                    </div>
                </div>

                <div data-rail-footer className="flex w-full shrink-0 flex-col items-start px-3 pt-2">
                    <ThemeControls expanded={expanded} tooltip={rail.bind} />
                </div>
            </nav>
            {rail.tooltip}
        </aside>
    )
}
