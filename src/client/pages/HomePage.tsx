import type { JSX, MouseEvent } from 'react'
import RouteLink from '../components/RouteLink'
import { setRouteParams } from '../hooks/useRouteParam'
import { categories, components } from '../registry'

const INTEGRATION_DOC = 'https://github.com/lucasschirm/now-react-daisyui/blob/main/docs/tailwind-daisyui-integration.md'

// Plain left-clicks go through the router. Modifier and middle clicks use the browser's default, as RouteLink does.
function openEmployeeSlate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setRouteParams({ experience: 'employee-slate', component: null })
}

// Shown with no `component` parameter, or with an unknown slug. The cards come from the registry.
export default function HomePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Tailwind CSS + daisyUI showcase</h1>
                <p className="text-base-content/70">
                    Each page shows one daisyUI component with Tailwind utilities, running inside a ServiceNow UI Page.
                </p>
                <a className="link link-primary w-fit" href={INTEGRATION_DOC} target="_blank" rel="noopener noreferrer">
                    How the Tailwind and daisyUI integration works
                </a>
            </div>
            <section className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold">Experiences</h2>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <a
                        href="?experience=employee-slate"
                        className="card bg-base-100 shadow transition hover:shadow-lg"
                        onClick={openEmployeeSlate}
                    >
                        <div className="card-body">
                            <h3 className="card-title">Employee Slate</h3>
                            <p className="text-base-content/70">A copy of the ServiceNow Employee Slate shell, built with daisyUI.</p>
                        </div>
                    </a>
                </div>
            </section>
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
                                    className="card bg-base-100 shadow transition hover:shadow-lg"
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
