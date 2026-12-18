import { useEffect, useRef, useState } from 'react'

type RequestKind = 'search' | 'page'

// The loading state of a lazy Typeahead, inferred from the items prop. start() remembers the items array the request
// began with; the request counts as pending until the consumer passes a different array. Each request gets its own
// AbortSignal, and starting another request (or cancel) aborts the previous one, so a stale response can be ignored.
// loadingOverride, when defined, replaces the inference: false clears both states (a failed request; Typeahead then also
// stops loading more pages), true reports the pending kind, or a search when nothing is pending.
export function useRequestState<T>(
    items: readonly T[],
    loadingOverride: boolean | undefined
): {
    loading: boolean
    loadingMore: boolean
    busy: () => boolean
    start: (kind: RequestKind) => void
    signal: () => AbortSignal
    cancel: () => void
} {
    const [pending, setPending] = useState<{ kind: RequestKind; snapshot: readonly T[] } | null>(null)
    const controllerRef = useRef<AbortController | null>(null)
    // The pending request as of the last start(), for busy(): handlers can run again before React re-renders.
    const pendingRef = useRef<{ kind: RequestKind; snapshot: readonly T[] } | null>(null)

    useEffect(() => () => controllerRef.current?.abort(), [])

    const waiting = loadingOverride ?? (pending !== null && items === pending.snapshot)
    const loading = waiting && pending?.kind !== 'page'
    const loadingMore = waiting && pending?.kind === 'page'

    function abort() {
        controllerRef.current?.abort()
        controllerRef.current = null
    }

    // True while a request is pending, even before the re-render that start() scheduled.
    function busy(): boolean {
        if (loadingOverride !== undefined) return loadingOverride
        return pendingRef.current !== null && pendingRef.current.snapshot === items
    }

    function start(kind: RequestKind) {
        abort()
        pendingRef.current = { kind, snapshot: items }
        setPending(pendingRef.current)
    }

    function signal(): AbortSignal {
        abort()
        controllerRef.current = new AbortController()
        return controllerRef.current.signal
    }

    function cancel() {
        abort()
        pendingRef.current = null
        setPending(null)
    }

    return { loading, loadingMore, busy, start, signal, cancel }
}
