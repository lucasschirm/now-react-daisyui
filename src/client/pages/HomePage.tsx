import type { JSX } from 'react'
import { House } from 'lucide-react'
import DemoSection from '../components/DemoSection'
import RouteLink from '../components/RouteLink'
import type { PageHeader } from '../components/shell/pageHeader'
import { categories, components } from '../registry'

export const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'

// Home has no registry entry, so its header is defined here.
export const HOME_HEADER: PageHeader = {
    icon: House,
    title: SITE_TITLE,
    subtitle: 'daisyUI components running inside a ServiceNow UI Page',
}

const INTEGRATION_DOC = 'https://github.com/lucasschirm/now-react-daisyui/blob/main/docs/tailwind-daisyui-integration.md'

// Shown with no `component` parameter, or with an unknown slug. The cards come from the registry.
export default function HomePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <DemoSection title="About this showcase">
                <p className="text-base-content/70">
                    Each page shows one daisyUI component with Tailwind utilities, running inside a ServiceNow UI Page.
                </p>
                <a className="link link-primary w-fit" href={INTEGRATION_DOC} target="_blank" rel="noopener noreferrer">
                    How the Tailwind and daisyUI integration works
                </a>
            </DemoSection>
            {categories.map((category) => {
                const items = components.filter((entry) => entry.category === category)
                if (items.length === 0) return null
                return (
                    <section key={category} className="flex flex-col gap-3">
                        <h2 className="text-xl font-semibold">{category}</h2>
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {items.map((entry) => (
                                <RouteLink
                                    key={entry.slug}
                                    component={entry.slug}
                                    className="card bg-es-card shadow transition hover:shadow-lg"
                                >
                                    <div className="card-body">
                                        <h3 className="card-title">
                                            <entry.icon size={20} strokeWidth={1.5} aria-hidden="true" />
                                            {entry.name}
                                        </h3>
                                    </div>
                                </RouteLink>
                            ))}
                        </div>
                    </section>
                )
            })}
        </div>
    )
}
