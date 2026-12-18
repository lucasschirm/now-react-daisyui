import type { AnchorHTMLAttributes, JSX, MouseEvent, ReactNode } from 'react'
import { hrefWithParams, setQueryParams, useSearch } from '../routing'
import type { ParamChanges } from '../routing'

// A link inside a demo. It changes only the `component` parameter and keeps every other parameter, so a demo
// inside ?component=link&variation=default stays on that variation. The showcase's RouteLink does the same in the
// showcase. Home is component={null}, which clears the variation too, because a variation belongs to its component.
// Plain left-clicks go through the router, and onNavigate runs after that. Modifier and middle clicks keep the
// browser's default. Other anchor attributes (aria-current, className) are passed through to the <a>.
type DemoLinkProps = {
    component: string | null
    className?: string
    children: ReactNode
    onNavigate?: () => void
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick' | 'className' | 'children'>

function changesFor(component: string | null): ParamChanges {
    return component === null ? { component: null, variation: null } : { component }
}

export default function DemoLink({ component, className, children, onNavigate, ...rest }: DemoLinkProps): JSX.Element {
    // Subscribing to the query string keeps the href current after any navigation.
    const search = useSearch()
    const href = hrefWithParams(changesFor(component), search)

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        setQueryParams(changesFor(component))
        onNavigate?.()
    }

    return (
        <a {...rest} href={href} className={className} onClick={onClick}>
            {children}
        </a>
    )
}
