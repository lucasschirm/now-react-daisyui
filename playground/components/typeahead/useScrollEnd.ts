import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

// Calls onEnd when the sentinel (the last row of the list) comes within 64px of the bottom of the scrolling panel.
// An IntersectionObserver only reports changes, so a sentinel that is still visible after a page arrives (a short page,
// or a tall panel) would never fire again. The observer is therefore recreated whenever resetKey (the item count) or
// enabled changes, and a new observer reports the current state at once (React Aria re-observes for the same reason).
export function useScrollEnd(
    rootRef: RefObject<HTMLElement | null>,
    sentinelRef: RefObject<HTMLElement | null>,
    enabled: boolean,
    onEnd: () => void,
    resetKey: number
): void {
    const onEndRef = useRef(onEnd)

    useEffect(() => {
        onEndRef.current = onEnd
    }, [onEnd])

    useEffect(() => {
        const root = rootRef.current
        const sentinel = sentinelRef.current
        if (!enabled || !root || !sentinel) return
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) onEndRef.current()
            },
            { root, rootMargin: '0px 0px 64px 0px' }
        )
        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [rootRef, sentinelRef, enabled, resetKey])
}
