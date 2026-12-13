import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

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
            {Array.from({ length: count }, (_, index) => (
                <div
                    key={index}
                    className={['flex h-48 items-center justify-center text-xl font-bold', itemClasses[index]].join(' ')}
                >
                    Item {index + 1}
                </div>
            ))}
        </figure>
    )
}

export default function HoverGalleryPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Hover Gallery</h1>
                <p className="text-base-content/70">
                    A strip of items that opens on hover. Only the first item shows at rest. Move the mouse across the
                    gallery to reveal the others one at a time.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/hover-gallery/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Hover Gallery
                </a>
            </div>

            <DemoSection title="Two items" description="Hover the right half to open the second item.">
                <Gallery count={2} />
            </DemoSection>

            <DemoSection title="Four items" description="Each item becomes one column while the mouse is on the gallery.">
                <Gallery count={4} />
            </DemoSection>

            <DemoSection title="Nine items" description="The maximum daisyUI supports is nine items.">
                <Gallery count={9} />
            </DemoSection>
        </div>
    )
}
