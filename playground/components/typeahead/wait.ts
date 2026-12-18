// Resolves after ms, or rejects with an AbortError as soon as signal aborts, the way fetch does. The Typeahead page's
// demos use it to stand in for a slow server.
export function wait(ms: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        const abortError = () => new DOMException('The wait was cancelled.', 'AbortError')
        if (signal.aborted) {
            reject(abortError())
            return
        }
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', onAbort)
            resolve()
        }, ms)
        function onAbort() {
            clearTimeout(timer)
            reject(abortError())
        }
        signal.addEventListener('abort', onAbort, { once: true })
    })
}
