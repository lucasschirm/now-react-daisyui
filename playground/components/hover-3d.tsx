import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// hover-3d is CSS only. The first child is the card face. The eight children after it are empty layers in a 3x3 grid
// around the face. daisyUI's CSS reads :hover on those layers and tilts the face toward the mouse, so the markup must be
// exactly one face followed by eight layers.
function TiltCard({ className, label }: { className: string; label: string }): JSX.Element {
    return (
        <div className="hover-3d">
            <figure className={className}>
                <div className="flex h-full w-full items-center justify-center text-xl font-bold">{label}</div>
            </figure>
            {[...Array(8).keys()].map((index) => (
                <div key={index} />
            ))}
        </div>
    )
}

function TiltCardVariation(): JSX.Element {
    return (
        <TiltCard
            className="h-48 w-64 rounded-2xl sm:w-80 bg-linear-to-br from-primary to-secondary text-primary-content"
            label="Hover me"
        />
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-8">
            <TiltCard
                className="h-40 w-64 rounded-2xl bg-linear-to-br from-accent to-info text-accent-content"
                label="Accent"
            />
            <TiltCard
                className="h-40 w-64 rounded-2xl bg-linear-to-br from-success to-warning text-success-content"
                label="Success"
            />
            <TiltCard
                className="h-40 w-64 rounded-2xl bg-linear-to-br from-neutral to-primary text-neutral-content"
                label="Neutral"
            />
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end gap-8">
            <TiltCard className="h-32 w-48 rounded-xl bg-base-300 text-base-content" label="Small" />
            <TiltCard className="h-48 w-72 rounded-2xl bg-base-300 text-base-content" label="Medium" />
            <TiltCard className="h-64 w-64 rounded-3xl sm:w-96 bg-base-300 text-base-content" label="Large" />
        </div>
    )
}

const hover3d: PlaygroundComponent = {
    slug: 'hover-3d',
    name: 'Hover 3D',
    category: 'Data display',
    summary:
        'A card that tilts toward the mouse and catches a light shine. The effect is CSS only: move the mouse over the card.',
    docsUrl: 'https://daisyui.com/components/hover-3d/',
    variations: [
        {
            slug: 'tilt-card',
            name: 'Tilt card',
            description: 'The face follows the pointer across its nine zones.',
            Render: TiltCardVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'The face is a Tailwind gradient, so any color works.',
            Render: ColorsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'The face sets the size. The layers scale with it.',
            Render: SizesVariation,
        },
    ],
}

export default hover3d
