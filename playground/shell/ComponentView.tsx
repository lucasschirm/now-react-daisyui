import type { JSX } from 'react'
import type { PlaygroundComponent, Variation } from '../registry'
import PlaygroundLink from './PlaygroundLink'
import VariationFrame from './VariationFrame'

type ComponentViewProps = { component: PlaygroundComponent; variation: Variation | null }

// One component: its heading, then every variation, or only the chosen one. The first variation is the intro card.
export default function ComponentView({ component, variation }: ComponentViewProps): JSX.Element {
    const shown = variation === null ? component.variations : [variation]
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold" data-playground-component-heading="">{component.name}</h1>
                {variation !== null && (
                    <PlaygroundLink component={component.slug} className="link link-hover w-fit">
                        Show all {component.name} variations
                    </PlaygroundLink>
                )}
            </div>
            {shown.map((item) => (
                <VariationFrame
                    key={item.slug}
                    id={`${component.slug}/${item.slug}`}
                    name={item.name}
                    description={item.description}
                >
                    <item.Render />
                </VariationFrame>
            ))}
        </div>
    )
}
