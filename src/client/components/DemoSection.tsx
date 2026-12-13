import type { JSX, ReactNode } from 'react'

// A titled card that wraps one example on a component page.
export default function DemoSection({
    title,
    description,
    children,
}: {
    title: string
    description?: string
    children: ReactNode
}): JSX.Element {
    return (
        <section className="card bg-base-100 shadow">
            <div className="card-body">
                <h2 className="card-title">{title}</h2>
                {description && <p className="text-base-content/70">{description}</p>}
                {children}
            </div>
        </section>
    )
}
