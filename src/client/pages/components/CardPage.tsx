import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const ART_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">' +
    '<rect width="400" height="240" fill="#6366f1"/>' +
    '<circle cx="300" cy="80" r="60" fill="#f59e0b"/>' +
    '<path d="M0 200 L120 120 L220 190 L400 110 V240 H0Z" fill="#0f766e"/>' +
    '</svg>'
const ART_SRC = `data:image/svg+xml,${encodeURIComponent(ART_SVG)}`

// Full class strings for the border and shadow variants.
const frames = [
    { label: 'Plain', className: 'card w-64 bg-base-100' },
    { label: 'Shadow', className: 'card w-64 bg-base-100 shadow-md' },
    { label: 'Border', className: 'card card-border w-64 bg-base-100' },
    { label: 'Dash border', className: 'card card-dash w-64 bg-base-100' },
]

const sizes = [
    { label: 'Extra small', className: 'card card-xs w-64 bg-base-100 shadow-sm' },
    { label: 'Small', className: 'card card-sm w-64 bg-base-100 shadow-sm' },
    { label: 'Medium (default)', className: 'card card-md w-64 bg-base-100 shadow-sm' },
    { label: 'Large', className: 'card card-lg w-64 bg-base-100 shadow-sm' },
    { label: 'Extra large', className: 'card card-xl w-64 bg-base-100 shadow-sm' },
]

export default function CardPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Card</h1>
                <p className="text-base-content/70">
                    A container for a related group of content. Cards are pure CSS: no JavaScript is needed.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/card/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI card documentation
                </a>
            </div>

            <DemoSection title="Basic card" description="card-body holds the title, the text and the actions.">
                <div className="card w-full max-w-sm bg-base-200 shadow-sm sm:w-96">
                    <div className="card-body">
                        <h3 className="card-title">Card title</h3>
                        <p>A short paragraph that explains what the card holds.</p>
                        <div className="card-actions justify-end">
                            <button className="btn btn-primary">Buy now</button>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Image and actions" description="figure holds the image at the top of the card.">
                <div className="card w-full max-w-sm bg-base-200 shadow-sm sm:w-96">
                    <figure>
                        <img src={ART_SRC} alt="Abstract landscape" />
                    </figure>
                    <div className="card-body">
                        <h3 className="card-title">
                            Card with image
                            <span className="badge badge-secondary">New</span>
                        </h3>
                        <p>Images go at the top, and actions go at the bottom of the body.</p>
                        <div className="card-actions justify-end">
                            <button className="btn btn-ghost">Share</button>
                            <button className="btn btn-primary">Open</button>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection
                title="Variants"
                description="Border and shadow change the frame. The dashed border is a daisyUI variant too."
            >
                <div className="flex flex-wrap gap-4">
                    {frames.map((frame) => (
                        <div key={frame.label} className={frame.className}>
                            <div className="card-body">
                                <h3 className="card-title">{frame.label}</h3>
                                <p className="text-base-content/70">A card with the {frame.label.toLowerCase()} frame.</p>
                            </div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="The size class sets the padding and the text size inside the card.">
                <div className="flex flex-wrap gap-4">
                    {sizes.map((size) => (
                        <div key={size.label} className={size.className}>
                            <div className="card-body">
                                <h3 className="card-title">{size.label}</h3>
                                <p>Padding and text scale with the size.</p>
                            </div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Side by side" description="card-side puts the image beside the body, for wide screens.">
                <div className="card w-full max-w-xl bg-base-200 shadow-sm sm:card-side">
                    <figure className="w-full sm:w-1/2">
                        <img src={ART_SRC} alt="Abstract landscape, side" className="h-48 w-full object-cover sm:h-full" />
                    </figure>
                    <div className="card-body">
                        <h3 className="card-title">Side card</h3>
                        <p>The image and the body share a row.</p>
                        <div className="card-actions justify-end">
                            <button className="btn btn-primary">Read</button>
                        </div>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
