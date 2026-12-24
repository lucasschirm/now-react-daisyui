import type { JSX } from 'react'
import type { PlaygroundComponent, Variation } from './registry'

// The showcase's first card on every component page: "About the <name>", with the intro and the docs link. A component
// file gives that text once, as summary and docsUrl, and registry.ts adds the card in front of its other variations.
export function withAbout(component: PlaygroundComponent): PlaygroundComponent {
    return { ...component, variations: [aboutVariation(component), ...component.variations] }
}

function aboutVariation({ name, summary, docsUrl }: PlaygroundComponent): Variation {
    const title = `About the ${name}`
    return {
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name: title,
        Render: function About(): JSX.Element {
            return (
                <>
                    <p className="text-base-content/70">{summary}</p>
                    <a className="link link-primary w-fit" href={docsUrl} target="_blank" rel="noopener noreferrer">
                        daisyUI {name} documentation
                    </a>
                </>
            )
        },
    }
}
