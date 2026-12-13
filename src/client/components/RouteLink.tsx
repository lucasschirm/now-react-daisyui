import type { JSX, MouseEvent, ReactNode } from 'react'
import { useRouteParam } from '../hooks/useRouteParam'

// A link that changes the `component` query parameter. Home is component={null} (href "?").
// Plain left-clicks go through the router. Modifier and middle clicks use the browser's default.
export default function RouteLink({
    component,
    className,
    children,
}: {
    component: string | null
    className?: string
    children: ReactNode
}): JSX.Element {
    const [, setComponent] = useRouteParam('component')
    const href = component === null ? '?' : `?component=${encodeURIComponent(component)}`

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        setComponent(component)
    }

    return (
        <a href={href} className={className} onClick={onClick}>
            {children}
        </a>
    )
}
