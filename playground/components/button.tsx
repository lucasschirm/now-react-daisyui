import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

type Variant = { label: string; className: string }

// Full class strings only. Tailwind finds classes by scanning the source text, so a class built at runtime
// (for example `btn-${color}`) is never generated and would render unstyled.
const colors: Variant[] = [
    { label: 'Neutral', className: 'btn btn-neutral' },
    { label: 'Primary', className: 'btn btn-primary' },
    { label: 'Secondary', className: 'btn btn-secondary' },
    { label: 'Accent', className: 'btn btn-accent' },
    { label: 'Info', className: 'btn btn-info' },
    { label: 'Success', className: 'btn btn-success' },
    { label: 'Warning', className: 'btn btn-warning' },
    { label: 'Error', className: 'btn btn-error' },
]

const styles: Variant[] = [
    { label: 'Default', className: 'btn btn-primary' },
    { label: 'Outline', className: 'btn btn-outline btn-primary' },
    { label: 'Dash', className: 'btn btn-dash btn-primary' },
    { label: 'Soft', className: 'btn btn-soft btn-primary' },
    { label: 'Ghost', className: 'btn btn-ghost' },
    { label: 'Link', className: 'btn btn-link' },
]

const sizes: Variant[] = [
    { label: 'Extra small', className: 'btn btn-xs btn-primary' },
    { label: 'Small', className: 'btn btn-sm btn-primary' },
    { label: 'Medium', className: 'btn btn-md btn-primary' },
    { label: 'Large', className: 'btn btn-lg btn-primary' },
    { label: 'Extra large', className: 'btn btn-xl btn-primary' },
]

const shapes: Variant[] = [
    { label: 'Wide', className: 'btn btn-wide btn-primary' },
    { label: '+', className: 'btn btn-circle btn-primary' },
    { label: '+', className: 'btn btn-square btn-primary' },
]

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {colors.map((item) => (
                <button key={item.label} type="button" className={item.className}>
                    {item.label}
                </button>
            ))}
        </div>
    )
}

function StylesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {styles.map((item) => (
                <button key={item.label} type="button" className={item.className}>
                    {item.label}
                </button>
            ))}
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {sizes.map((item) => (
                <button key={item.label} type="button" className={item.className}>
                    {item.label}
                </button>
            ))}
        </div>
    )
}

function ShapesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
                {shapes.map((item) => (
                    <button key={item.label + item.className} type="button" className={item.className}>
                        {item.label}
                    </button>
                ))}
            </div>
            <button type="button" className="btn btn-block btn-primary">
                Block
            </button>
        </div>
    )
}

function StatesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-active btn-primary">
                Active
            </button>
            <button type="button" className="btn btn-primary" disabled>
                Disabled
            </button>
            <button type="button" className="btn btn-primary">
                <span className="loading loading-spinner" aria-hidden="true" />
                Loading
            </button>
        </div>
    )
}

const button: PlaygroundComponent = {
    slug: 'button',
    name: 'Button',
    category: 'Actions',
    summary:
        'A button in a color, style, size or shape. Buttons are pure CSS in daisyUI: no JavaScript is needed for any variant on this page.',
    docsUrl: 'https://daisyui.com/components/button/',
    variations: [
        {
            slug: 'colors',
            name: 'Colors',
            description: 'The semantic colors. Each is a separate class (btn-primary, btn-error, ...).',
            Render: ColorsVariation,
        },
        {
            slug: 'styles',
            name: 'Styles',
            description: 'Outline, dash, soft, ghost and link change how the color is applied.',
            Render: StylesVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'btn-xs through btn-xl.',
            Render: SizesVariation,
        },
        {
            slug: 'shapes',
            name: 'Shapes',
            description: 'Wide, circle and square. Block fills the full width of its container.',
            Render: ShapesVariation,
        },
        {
            slug: 'states',
            name: 'States',
            description: 'Active, disabled and loading.',
            Render: StatesVariation,
        },
    ],
}

export default button
