import { useEffect } from 'react'

// Calls onCommit once React has committed the first render, so the loading overlay does not fade onto an empty #root.
// createRoot().render() is scheduled, not synchronous, and the preloaded stylesheet often arrives first.
export default function FirstCommit({ onCommit }: { onCommit: () => void }): null {
    useEffect(() => {
        onCommit()
    }, [onCommit])
    return null
}
