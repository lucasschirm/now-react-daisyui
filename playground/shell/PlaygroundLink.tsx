import type { AnchorHTMLAttributes, JSX, MouseEvent, ReactNode } from 'react'
import { navigate, routeHref } from '../routing'

// A link that moves between playground routes. Plain left-clicks use the router, and onNavigate runs after that (the
// phone drawer closes this way). Modifier and middle clicks keep the browser's default. Other anchor attributes
// (aria-current, className) are passed through.
type PlaygroundLinkProps = {
    component: string | null
    variation?: string | null
    template?: string | null
    className?: string
    children: ReactNode
    onNavigate?: () => void
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick' | 'className' | 'children'>

export default function PlaygroundLink({
    component,
    variation,
    template,
    className,
    children,
    onNavigate,
    ...rest
}: PlaygroundLinkProps): JSX.Element {
    const href = routeHref({ component, variation, template })

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate({ component, variation, template })
        onNavigate?.()
    }

    return (
        <a {...rest} href={href} className={className} onClick={onClick}>
            {children}
        </a>
    )
}
