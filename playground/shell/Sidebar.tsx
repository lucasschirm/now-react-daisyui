import type { JSX } from 'react'
import { categories, components } from '../registry'
import PlaygroundLink from './PlaygroundLink'

type SidebarProps = { id: string; component: string | null; variation: string | null; onNavigate?: () => void }

// The component list, grouped by category. The open component lists its variations.
export default function Sidebar({ id, component, variation, onNavigate }: SidebarProps): JSX.Element {
    return (
        <nav id={id} aria-label="Components" className="min-h-full max-h-dvh w-72 overflow-y-auto bg-base-200 p-4">
            {categories.map((category) => {
                const items = components.filter((item) => item.category === category)
                if (items.length === 0) return null
                return (
                    <ul key={category} className="menu w-full">
                        <li className="menu-title">{category}</li>
                        {items.map((item) => {
                            const open = item.slug === component
                            const current = open && variation === null
                            return (
                                <li key={item.slug}>
                                    <PlaygroundLink
                                        component={item.slug}
                                        className={current ? 'menu-active' : undefined}
                                        aria-current={current ? 'page' : undefined}
                                        onNavigate={onNavigate}
                                    >
                                        {item.name}
                                    </PlaygroundLink>
                                    {open && (
                                        <ul>
                                            {item.variations.map((entry) => {
                                                const selected = entry.slug === variation
                                                return (
                                                    <li key={entry.slug}>
                                                        <PlaygroundLink
                                                            component={item.slug}
                                                            variation={entry.slug}
                                                            className={selected ? 'menu-active' : undefined}
                                                            aria-current={selected ? 'page' : undefined}
                                                            onNavigate={onNavigate}
                                                        >
                                                            {entry.name}
                                                        </PlaygroundLink>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                )
            })}
        </nav>
    )
}
