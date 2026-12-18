import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Divider is pure CSS: a flex row (or column with divider-horizontal) whose :before and :after lines are the rule.
const colors = {
    default: 'divider',
    primary: 'divider divider-primary',
    secondary: 'divider divider-secondary',
    accent: 'divider divider-accent',
    neutral: 'divider divider-neutral',
    success: 'divider divider-success',
    warning: 'divider divider-warning',
    info: 'divider divider-info',
    error: 'divider divider-error',
} as const

function HorizontalVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            <p>Content above the rule.</p>
            <div className={colors.default}>Plain</div>
            <p>Content below the rule.</p>
            <div className="divider">OR</div>
            <button type="button" className="btn btn-primary">
                Continue with email
            </button>
        </div>
    )
}

function LabelPositionVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            <div className="divider divider-start">Start</div>
            <div className="divider divider-end">End</div>
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            {Object.entries(colors).map(([name, className]) => (
                <div key={name} className={className}>
                    {name}
                </div>
            ))}
        </div>
    )
}

function VerticalVariation(): JSX.Element {
    return (
        <div className="flex h-24 items-center justify-center gap-0">
            <div className="grid h-20 w-24 place-items-center rounded-box bg-base-200">Left</div>
            <div className="divider divider-horizontal">OR</div>
            <div className="grid h-20 w-24 place-items-center rounded-box bg-base-200">Right</div>
        </div>
    )
}

const divider: PlaygroundComponent = {
    slug: 'divider',
    name: 'Divider',
    category: 'Layout',
    summary:
        'A horizontal or vertical rule that separates content. It can carry a label in the middle, or at its start or end. Everything here is CSS, with no JavaScript.',
    docsUrl: 'https://daisyui.com/components/divider/',
    variations: [
        {
            slug: 'horizontal',
            name: 'Horizontal',
            description: 'A plain rule, then a rule with a label in the middle.',
            Render: HorizontalVariation,
        },
        {
            slug: 'label-position',
            name: 'Label position',
            description: 'divider-start and divider-end move the label to one side.',
            Render: LabelPositionVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color class tints the rule.',
            Render: ColorsVariation,
        },
        {
            slug: 'vertical',
            name: 'Vertical',
            description: 'divider-horizontal turns the rule into a column, which sits between two items in a row.',
            Render: VerticalVariation,
        },
    ],
}

export default divider
