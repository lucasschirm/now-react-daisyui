import type { AnchorHTMLAttributes, JSX, MouseEvent, ReactNode } from 'react'
import { useRouteParam } from '../hooks/useRouteParam'

// A link that changes the `component` query parameter. Home is component={null} (href "?").
// Plain left-clicks go through the router, and onNavigate runs after that. Modifier and middle clicks use the browser's
// default. Other anchor attributes (aria-current, data-tip, title) are passed through to the <a>.
type RouteLinkProps = {
    component: string | null
    className?: string
    children: ReactNode
    onNavigate?: () => void
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick' | 'className' | 'children'>

export default function RouteLink({ component, className, children, onNavigate, ...rest }: RouteLinkProps): JSX.Element {
    const [, setComponent] = useRouteParam('component')
    const href = component === null ? '?' : `?component=${encodeURIComponent(component)}`

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        setComponent(component)
        onNavigate?.()
    }

    return (
        <a {...rest} href={href} className={className} onClick={onClick}>
            {children}
        </a>
    )
}
