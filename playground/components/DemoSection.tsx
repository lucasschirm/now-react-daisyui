import type { JSX, ReactNode } from 'react'

// A titled card that wraps one example on a component page. `actions` sits at the right end of the title row.
export default function DemoSection({
    title,
    description,
    actions,
    children,
}: {
    title: string
    description?: string
    actions?: ReactNode
    children: ReactNode
}): JSX.Element {
    return (
        <section className="card bg-es-card shadow">
            <div className="card-body">
                {actions ? (
                    <div className="flex items-start justify-between gap-4">
                        <h2 className="card-title">{title}</h2>
                        {actions}
                    </div>
                ) : (
                    <h2 className="card-title">{title}</h2>
                )}
                {description && <p className="text-base-content/70">{description}</p>}
                {children}
            </div>
        </section>
    )
}
