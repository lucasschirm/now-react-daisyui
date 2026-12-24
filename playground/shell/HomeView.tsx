import type { JSX } from 'react'
import { categories, components } from '../registry'
import { templates } from '../templates'
import PlaygroundLink from './PlaygroundLink'

export default function HomeView(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Components</h1>
                <p className="text-base-content/70">
                    Pick a component to see all of its variations, or a variation from the sidebar to see it alone.
                </p>
            </div>
            {categories.map((category) => {
                const items = components.filter((item) => item.category === category)
                if (items.length === 0) return null
                return (
                    <section key={category} className="flex flex-col gap-2">
                        <h2 className="text-xl font-semibold">{category}</h2>
                        <ul className="flex flex-wrap gap-x-6 gap-y-2">
                            {items.map((item) => (
                                <li key={item.slug}>
                                    <PlaygroundLink component={item.slug} className="link link-primary">
                                        {item.name}
                                    </PlaygroundLink>
                                </li>
                            ))}
                        </ul>
                    </section>
                )
            })}
            <section className="flex flex-col gap-2">
                <h2 className="text-xl font-semibold">Templates</h2>
                <p className="text-base-content/70">Whole pages built from several components.</p>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    {templates.map((item) => (
                        <li key={item.slug}>
                            <PlaygroundLink component={null} template={item.slug} className="link link-primary">
                                {item.name}
                            </PlaygroundLink>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    )
}
