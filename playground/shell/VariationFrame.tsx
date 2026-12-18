import type { JSX, ReactNode } from 'react'

// The frame around one variation: a copy of src/client/components/DemoSection.tsx, with the playground's hooks for
// the browser suite. The id is "<component>/<variation>".
type VariationFrameProps = {
    id: string
    name: string
    description?: string
    children: ReactNode
}

export default function VariationFrame({ id, name, description, children }: VariationFrameProps): JSX.Element {
    return (
        <section className="card bg-es-card shadow" data-playground-variation={id}>
            <div className="card-body">
                <h2 className="card-title">{name}</h2>
                {description && <p className="text-base-content/70">{description}</p>}
                <div className="contents" data-playground-variation-content="">
                    {children}
                </div>
            </div>
        </section>
    )
}
