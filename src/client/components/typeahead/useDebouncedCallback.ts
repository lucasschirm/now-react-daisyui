import { useEffect, useRef } from 'react'

// Runs callback(text) once the calls to schedule stop for delayMs. The latest callback is read when the timer fires, so
// a consumer passing a new arrow function on every render never resets a pending timer (react-bootstrap-typeahead
// documents that pitfall). The timer is cleared on unmount.
export function useDebouncedCallback(
    callback: (text: string) => void,
    delayMs: number
): { schedule: (text: string) => void; cancel: () => void } {
    const callbackRef = useRef(callback)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    useEffect(
        () => () => {
            if (timerRef.current !== null) clearTimeout(timerRef.current)
        },
        []
    )

    function cancel() {
        if (timerRef.current !== null) clearTimeout(timerRef.current)
        timerRef.current = null
    }

    function schedule(text: string) {
        cancel()
        timerRef.current = setTimeout(() => {
            timerRef.current = null
            callbackRef.current(text)
        }, delayMs)
    }

    return { schedule, cancel }
}
