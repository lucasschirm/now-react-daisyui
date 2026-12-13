import { useCallback, useEffect, useState } from 'react'
import type { CustomEventWithFireTop } from '../types/polaris'

// Query-string routing without a router library. Reads the parameter from location.search.
// The setter writes it with history.pushState (never a hash) and popstate re-reads it, so back and forward work.
// The page path is the Polaris-required `x_tailwind_daisyui_showcase.do`. See docs/showcase-app.md.
const PAGE_PATH = 'x_tailwind_daisyui_showcase.do'

function readParam(name: string): string | null {
    return new URLSearchParams(window.location.search).get(name)
}

export function useRouteParam(name: string): [string | null, (value: string | null) => void] {
    const [value, setValue] = useState<string | null>(() => readParam(name))

    useEffect(() => {
        const onPopState = () => setValue(readParam(name))
        window.addEventListener('popstate', onPopState)
        return () => window.removeEventListener('popstate', onPopState)
    }, [name])

    const set = useCallback(
        (next: string | null) => {
            const params = new URLSearchParams(window.location.search)
            if (next === null) params.delete(name)
            else params.set(name, next)
            const search = params.toString() ? `?${params.toString()}` : ''

            window.history.pushState({}, '', `${window.location.pathname}${search}`)
            setValue(next)

            // Inside Polaris (iframe), also tell the parent so its address bar and history match.
            const ce = window.CustomEvent as CustomEventWithFireTop | undefined
            if (window.self !== window.top && ce?.fireTop) {
                ce.fireTop('magellanNavigator.permalink.set', {
                    relativePath: PAGE_PATH + search,
                    title: document.title,
                })
            }
        },
        [name]
    )

    return [value, set]
}
