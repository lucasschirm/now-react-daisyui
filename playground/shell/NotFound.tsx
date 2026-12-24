import type { JSX } from 'react'
import PlaygroundLink from './PlaygroundLink'

// Shown for an unknown component, variation or template. It does not fall back to the home page, so a stale link fails loudly.
export default function NotFound(): JSX.Element {
    return (
        <div className="flex flex-col gap-4" data-playground-not-found="">
            <h1 className="text-3xl font-bold">Not found</h1>
            <p className="text-base-content/70">No component, variation or template matches this address.</p>
            <PlaygroundLink component={null} className="link link-primary w-fit">
                Back to the components
            </PlaygroundLink>
        </div>
    )
}
