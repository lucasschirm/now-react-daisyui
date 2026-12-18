import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// hover-gallery is CSS only. Every child of the figure is one item. Only the first item shows until the mouse is over
// the gallery. Then the item under the mouse grows to the full width and the others are hidden behind it.
// The number of items sets the number of columns, so the item count is the only input.
const itemClasses = [
    'bg-primary text-primary-content',
    'bg-secondary text-secondary-content',
    'bg-accent text-accent-content',
    'bg-info text-info-content',
    'bg-success text-success-content',
    'bg-warning text-warning-content',
    'bg-error text-error-content',
    'bg-neutral text-neutral-content',
    'bg-base-300 text-base-content',
]

function Gallery({ count }: { count: number }): JSX.Element {
    return (
        <figure className="hover-gallery max-w-xl rounded-box">
            {/* The item must not have a display utility (flex, grid). daisyUI hides the first item with
                display: none when the pointer is over another item, and a display class on the item would win. */}
            {[...Array(count).keys()].map((index) => (
                <div key={index} className={['h-48', itemClasses[index]].join(' ')}>
                    <div className="flex h-full items-center justify-center text-xl font-bold">Item {index + 1}</div>
                </div>
            ))}
        </figure>
    )
}

function TwoItemsVariation(): JSX.Element {
    return <Gallery count={2} />
}

function FourItemsVariation(): JSX.Element {
    return <Gallery count={4} />
}

function NineItemsVariation(): JSX.Element {
    return <Gallery count={9} />
}

const hoverGallery: PlaygroundComponent = {
    slug: 'hover-gallery',
    name: 'Hover Gallery',
    category: 'Data display',
    summary:
        'A strip of items that opens on hover. Only the first item shows at rest. Move the mouse across the gallery to reveal the others one at a time.',
    docsUrl: 'https://daisyui.com/components/hover-gallery/',
    variations: [
        {
            slug: 'two-items',
            name: 'Two items',
            description: 'Hover the right half to open the second item.',
            Render: TwoItemsVariation,
        },
        {
            slug: 'four-items',
            name: 'Four items',
            description: 'Each item becomes one column while the mouse is on the gallery.',
            Render: FourItemsVariation,
        },
        {
            slug: 'nine-items',
            name: 'Nine items',
            description: 'The maximum daisyUI supports is nine items.',
            Render: NineItemsVariation,
        },
    ],
}

export default hoverGallery
