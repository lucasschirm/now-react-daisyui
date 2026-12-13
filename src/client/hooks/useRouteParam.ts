import { useCallback, useSyncExternalStore } from 'react'

// Query-string routing without a router library. The URL is the single source of truth.
// Every component that calls useRouteParam reads location.search through useSyncExternalStore.
//
// Why a custom event: history.pushState does not fire popstate, so a link that pushes a new URL would never
// notify the other readers (App, the sidebar, the page). The setter therefore dispatches ROUTE_CHANGE_EVENT
// after pushState, and the store listens to both popstate (back/forward) and that event.

// The Polaris page path. The parent frame uses it for the permalink. See docs/showcase-app.md.
export const PAGE_PATH = 'x_tailwind_daisyui_showcase.do'

const ROUTE_CHANGE_EVENT = 'showcase:routechange'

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

export function useRouteParam(name: string): [string | null, (value: string | null) => void] {
    const value = useSyncExternalStore(subscribe, () => readParam(name), () => null)

    const set = useCallback(
        (next: string | null) => {
            const params = new URLSearchParams(window.location.search)
            if (next === null) params.delete(name)
            else params.set(name, next)
            const search = params.toString() ? `?${params.toString()}` : ''

            window.history.pushState({}, '', `${window.location.pathname}${search}`)
            window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
        },
        [name]
    )

    return [value, set]
}
