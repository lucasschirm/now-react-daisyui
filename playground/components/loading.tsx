import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Full class strings only. The sizes and styles are looked up here, so Tailwind sees every class.
const STYLES = [
    { label: 'Spinner', className: 'loading loading-spinner' },
    { label: 'Dots', className: 'loading loading-dots' },
    { label: 'Ball', className: 'loading loading-ball' },
    { label: 'Bars', className: 'loading loading-bars' },
    { label: 'Infinity', className: 'loading loading-infinity' },
]

const SIZES = [
    { label: 'xs', className: 'loading loading-spinner loading-xs' },
    { label: 'sm', className: 'loading loading-spinner loading-sm' },
    { label: 'md', className: 'loading loading-spinner loading-md' },
    { label: 'lg', className: 'loading loading-spinner loading-lg' },
    { label: 'xl', className: 'loading loading-spinner loading-xl' },
]

const COLORS = [
    { label: 'Primary', className: 'loading loading-spinner text-primary' },
    { label: 'Secondary', className: 'loading loading-spinner text-secondary' },
    { label: 'Accent', className: 'loading loading-spinner text-accent' },
    { label: 'Success', className: 'loading loading-spinner text-success' },
    { label: 'Error', className: 'loading loading-spinner text-error' },
]

function StylesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-6">
            {STYLES.map((style) => (
                <div key={style.label} className="flex flex-col items-center gap-2">
                    <span className={style.className} role="status" aria-label={`${style.label} loading`} />
                    <span className="text-sm text-base-content/70">{style.label}</span>
                </div>
            ))}
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end gap-6">
            {SIZES.map((size) => (
                <div key={size.label} className="flex flex-col items-center gap-2">
                    <span className={size.className} role="status" aria-label={`${size.label} spinner`} />
                    <span className="text-sm text-base-content/70">{size.label}</span>
                </div>
            ))}
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-6">
            {COLORS.map((color) => (
                <div key={color.label} className="flex flex-col items-center gap-2">
                    <span className={color.className} role="status" aria-label={`${color.label} spinner`} />
                    <span className="text-sm text-base-content/70">{color.label}</span>
                </div>
            ))}
        </div>
    )
}

const loading: PlaygroundComponent = {
    slug: 'loading',
    name: 'Loading',
    category: 'Feedback',
    summary:
        'An animated indicator that work is in progress. It is pure CSS: the animation is built into the class, so the page needs no JavaScript.',
    docsUrl: 'https://daisyui.com/components/loading/',
    variations: [
        {
            slug: 'styles',
            name: 'Styles',
            description: 'Spinner, dots, ball, bars and infinity.',
            Render: StylesVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'The same spinner at five sizes.',
            Render: SizesVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'The colour comes from the text colour, so use a text-* utility.',
            Render: ColorsVariation,
        },
    ],
}

export default loading
