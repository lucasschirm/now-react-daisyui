import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Indicator is pure CSS. The indicator-item is absolutely positioned on the corner or edge named by its classes.
// Each placement is a full class string, so the page has no template-built class names.
const placements = [
    { label: 'Top end (default)', className: 'indicator-item badge badge-primary' },
    { label: 'Top start', className: 'indicator-item indicator-start badge badge-primary' },
    { label: 'Top center', className: 'indicator-item indicator-center badge badge-primary' },
    { label: 'Bottom end', className: 'indicator-item indicator-bottom indicator-end badge badge-primary' },
    { label: 'Bottom start', className: 'indicator-item indicator-bottom indicator-start badge badge-primary' },
    { label: 'Middle end', className: 'indicator-item indicator-middle indicator-end badge badge-primary' },
] as const

function BadgeVariation(): JSX.Element {
    return (
        <div className="indicator">
            <span className="indicator-item badge badge-secondary">99+</span>
            <div className="grid h-24 w-40 place-items-center rounded-box bg-base-200">Inbox</div>
        </div>
    )
}

function PlacementsVariation(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            {placements.map((placement) => (
                <div key={placement.label} className="flex flex-col items-center gap-2">
                    <div className="indicator">
                        <span className={placement.className}>New</span>
                        <div className="grid h-20 w-28 place-items-center rounded-box bg-base-200 text-sm">Card</div>
                    </div>
                    <span className="text-xs text-base-content/70">{placement.label}</span>
                </div>
            ))}
        </div>
    )
}

function StatusDotVariation(): JSX.Element {
    return (
        <div className="indicator">
            <span className="indicator-item status status-success"></span>
            <div className="grid h-16 w-16 place-items-center rounded-full bg-base-300">AB</div>
        </div>
    )
}

const indicator: PlaygroundComponent = {
    slug: 'indicator',
    name: 'Indicator',
    category: 'Layout',
    summary:
        'A small badge or status dot pinned to the corner or edge of another element. The indicator wrapper holds the content, and an indicator-item sits on top of it. Indicator is pure CSS, with no JavaScript.',
    docsUrl: 'https://daisyui.com/components/indicator/',
    variations: [
        {
            slug: 'badge',
            name: 'Badge',
            description: 'A count pinned to the top end corner.',
            Render: BadgeVariation,
        },
        {
            slug: 'placements',
            name: 'Placements',
            description: 'The indicator-item classes choose the corner or edge.',
            Render: PlacementsVariation,
        },
        {
            slug: 'status-dot',
            name: 'Status dot',
            description: 'A status indicator with a color, used next to an avatar.',
            Render: StatusDotVariation,
        },
    ],
}

export default indicator
