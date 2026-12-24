import { useSyncExternalStore } from 'react'

// Query-string routing for the playground: ?component=<slug> and &variation=<slug>, or ?template=<slug>.
// The URL is the only state.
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

// The whole query string. A component re-renders when any parameter changes, so an href built from it stays correct.
export function useSearch(): string {
    return useSyncExternalStore(subscribe, () => window.location.search, () => '')
}

export type Route = { component: string | null; variation?: string | null; template?: string | null }

// The href for a route. With no component and no template it is the home page ("?").
export function routeHref({ component, variation, template }: Route): string {
    const params = new URLSearchParams()
    if (component) {
        params.set('component', component)
        if (variation) params.set('variation', variation)
    } else if (template) {
        params.set('template', template)
    }
    const query = params.toString()
    return query ? `?${query}` : '?'
}

// Parameter changes: a string sets the parameter, null removes it. Every other parameter is kept.
export type ParamChanges = Record<string, string | null>

function searchWith(search: string, changes: ParamChanges): string {
    const params = new URLSearchParams(search)
    for (const [name, value] of Object.entries(changes)) {
        if (value === null) params.delete(name)
        else params.set(name, value)
    }
    const query = params.toString()
    return query ? `?${query}` : '?'
}

// The href that applies the changes to a query string (the current one, from useSearch).
export function hrefWithParams(changes: ParamChanges, search: string): string {
    return searchWith(search, changes)
}

// Applies the changes to the current URL in a new history entry, keeping every other parameter.
export function setQueryParams(changes: ParamChanges): void {
    const search = searchWith(window.location.search, changes)
    window.history.pushState({}, '', `${window.location.pathname}${search}`)
    window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
}

// Moves to a route in a new history entry, at the top of the page. A variation that is not given is removed from the URL.
// Back and forward do not come through here, so the browser restores their scroll position.
export function navigate(route: Route): void {
    window.history.pushState({}, '', `${window.location.pathname}${routeHref(route)}`)
    window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
    window.scrollTo(0, 0)
}
