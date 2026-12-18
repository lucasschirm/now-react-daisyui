import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// The tooltip text is in data-tip, and the position is a tooltip-* class. Each tooltip wraps a focusable button,
// so daisyUI shows the tip on keyboard focus as well as on hover.
const POSITIONS = [
    { label: 'Top', className: 'tooltip tooltip-top', tip: 'Shown above' },
    { label: 'Bottom', className: 'tooltip tooltip-bottom', tip: 'Shown below' },
    { label: 'Left', className: 'tooltip tooltip-left', tip: 'Shown to the left' },
    { label: 'Right', className: 'tooltip tooltip-right', tip: 'Shown to the right' },
]

const COLORS = [
    { label: 'Primary', className: 'tooltip tooltip-primary' },
    { label: 'Secondary', className: 'tooltip tooltip-secondary' },
    { label: 'Accent', className: 'tooltip tooltip-accent' },
    { label: 'Info', className: 'tooltip tooltip-info' },
    { label: 'Success', className: 'tooltip tooltip-success' },
    { label: 'Warning', className: 'tooltip tooltip-warning' },
    { label: 'Error', className: 'tooltip tooltip-error' },
]

function PositionsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-6 py-12">
            {POSITIONS.map((position) => (
                <div key={position.label} className={position.className} data-tip={position.tip}>
                    <button type="button" className="btn">
                        {position.label}
                    </button>
                </div>
            ))}
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-6 py-12">
            {COLORS.map((color) => (
                <div key={color.label} className={color.className} data-tip={color.label}>
                    <button type="button" className="btn btn-sm">
                        {color.label}
                    </button>
                </div>
            ))}
        </div>
    )
}

function AlwaysOpenVariation(): JSX.Element {
    return (
        <div className="flex justify-center py-12">
            <div className="tooltip tooltip-open tooltip-top" data-tip="Always visible">
                <button type="button" className="btn">
                    Open tooltip
                </button>
            </div>
        </div>
    )
}

const tooltip: PlaygroundComponent = {
    slug: 'tooltip',
    name: 'Tooltip',
    category: 'Feedback',
    summary:
        'A short hint that appears when the user hovers over an element or focuses it with the keyboard. It is pure CSS, so the page needs no JavaScript. Tab to a button to see the focus case.',
    docsUrl: 'https://daisyui.com/components/tooltip/',
    variations: [
        {
            slug: 'positions',
            name: 'Positions',
            description: 'Hover or Tab to each button.',
            Render: PositionsVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'The tip takes a colour modifier.',
            Render: ColorsVariation,
        },
        {
            slug: 'always-open',
            name: 'Always open',
            description: 'tooltip-open keeps the tip visible without hover or focus.',
            Render: AlwaysOpenVariation,
        },
    ],
}

export default tooltip
