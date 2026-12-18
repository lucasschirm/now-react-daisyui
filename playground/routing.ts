import { useSyncExternalStore } from 'react'

// Query-string routing for the playground: ?component=<slug> and &variation=<slug>. The URL is the only state.
// A copy of src/client/hooks/useRouteParam.ts, which is not imported (the playground imports nothing from src/client).
// history.pushState fires no popstate event, so navigate() dispatches its own event for the readers to hear.

const ROUTE_CHANGE_EVENT = 'playground:routechange'

function readParam(name: string): string | null {
    return new URLSearchParams(window.location.search).get(name)
}

function subscribe(callback: () => void): () => void {
    window.addEventListener('popstate', callback)
    window.addEventListener(ROUTE_CHANGE_EVENT, callback)
    return () => {
        window.removeEventListener('popstate', callback)
        window.removeEventListener(ROUTE_CHANGE_EVENT, callback)
    }
}

export function useQueryParam(name: string): string | null {
    return useSyncExternalStore(subscribe, () => readParam(name), () => null)
}

export type Route = { component: string | null; variation?: string | null }

// The href for a route. A null component is the home page ("?").
export function routeHref({ component, variation }: Route): string {
    const params = new URLSearchParams()
    if (component) {
        params.set('component', component)
        if (variation) params.set('variation', variation)
    }
    const query = params.toString()
    return query ? `?${query}` : '?'
}

// Moves to a route in a new history entry. A variation that is not given is removed from the URL.
export function navigate(route: Route): void {
    window.history.pushState({}, '', `${window.location.pathname}${routeHref(route)}`)
    window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
}
