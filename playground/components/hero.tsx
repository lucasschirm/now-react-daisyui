import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Hero is pure CSS: a grid that centers its hero-content. There is no image here, so the background is a gradient.
// daisyUI does not set a viewport-height minimum, but the demo boxes below also have a fixed height, so the hero
// stays inside its DemoSection.

function BasicVariation(): JSX.Element {
    return (
        <div className="hero rounded-box bg-base-200 py-10">
            <div className="hero-content text-center">
                <div className="max-w-md">
                    <h1 className="text-4xl font-bold">Hello there</h1>
                    <p className="py-6 text-base-content/80">
                        Hero sections centre their content and give the page a clear starting point.
                    </p>
                    <button type="button" className="btn btn-primary">
                        Get started
                    </button>
                </div>
            </div>
        </div>
    )
}

function OverlayVariation(): JSX.Element {
    return (
        <div className="hero h-72 rounded-box bg-linear-to-br from-primary to-secondary">
            <div className="hero-overlay rounded-box"></div>
            <div className="hero-content text-center text-neutral-content">
                <div className="max-w-md">
                    <h1 className="text-5xl font-bold">Overlay hero</h1>
                    <p className="py-6">The overlay sits between the background and the content.</p>
                    <button type="button" className="btn btn-accent">
                        Explore
                    </button>
                </div>
            </div>
        </div>
    )
}

const hero: PlaygroundComponent = {
    slug: 'hero',
    name: 'Hero',
    category: 'Layout',
    summary:
        'A large banner that centers its content. Pair it with a background (a gradient here, or an image) and an optional overlay that darkens it for readable text. Hero is pure CSS, with no JavaScript.',
    docsUrl: 'https://daisyui.com/components/hero/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'A centered heading, a paragraph and a call to action.',
            Render: BasicVariation,
        },
        {
            slug: 'with-background-and-overlay',
            name: 'With background and overlay',
            description: 'A gradient stands in for an image. hero-overlay darkens it so the text stays readable.',
            Render: OverlayVariation,
        },
    ],
}

export default hero
