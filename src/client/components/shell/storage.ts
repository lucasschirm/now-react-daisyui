// localStorage for the shell's preferences (the rail's expanded state). Storage can throw (private mode, blocked site data), so every
// access is wrapped. A failed read returns null and a failed write is dropped, and the page keeps working.
export function readStored(key: string): string | null {
    try {
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

export function writeStored(key: string, value: string): void {
    try {
        window.localStorage.setItem(key, value)
    } catch {
        // Storage unavailable: the value applies for this page view only.
    }
}
