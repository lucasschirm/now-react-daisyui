import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A diff shows two items on top of each other. The diff-resizer is a native CSS resize handle:
// drag it left and right with the mouse to reveal more of one item.
function ComparisonVariation(): JSX.Element {
    return (
        <figure className="diff aspect-16/9 w-full rounded-box" tabIndex={0}>
            <div className="diff-item-1">
                <div className="grid h-full place-content-center bg-primary text-4xl font-black text-primary-content">
                    BEFORE
                </div>
            </div>
            <div className="diff-item-2">
                <div className="grid h-full place-content-center bg-secondary text-4xl font-black text-secondary-content">
                    AFTER
                </div>
            </div>
            <div className="diff-resizer" />
        </figure>
    )
}

function ShorterVariation(): JSX.Element {
    return (
        <figure className="diff aspect-video w-full max-w-md rounded-box" tabIndex={0}>
            <div className="diff-item-1">
                <div className="grid h-full place-content-center bg-accent text-2xl font-bold text-accent-content">
                    OLD
                </div>
            </div>
            <div className="diff-item-2">
                <div className="grid h-full place-content-center bg-success text-2xl font-bold text-success-content">
                    NEW
                </div>
            </div>
            <div className="diff-resizer" />
        </figure>
    )
}

const diff: PlaygroundComponent = {
    slug: 'diff',
    name: 'Diff',
    category: 'Data display',
    summary:
        "A before and after comparison. Drag the handle to compare two items. The drag is the browser's native CSS resize, so the component needs no JavaScript.",
    docsUrl: 'https://daisyui.com/components/diff/',
    variations: [
        {
            slug: 'comparison',
            name: 'Comparison',
            description: 'Drag the handle left or right with the mouse.',
            Render: ComparisonVariation,
        },
        {
            slug: 'shorter',
            name: 'Shorter',
            description: 'The same diff with a shorter height.',
            Render: ShorterVariation,
        },
    ],
}

export default diff
