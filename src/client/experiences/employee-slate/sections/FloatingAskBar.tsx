import { useState } from 'react'
import type { FormEvent, JSX } from 'react'
import { SlateIcon } from '../icons'

// The ask bar fixed at the bottom of every page except Home. Submitting non-blank text calls onAsk; the page then goes to Home.
export default function FloatingAskBar(props: { onAsk: (text: string) => void }): JSX.Element {
    const [draft, setDraft] = useState('')

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const text = draft.trim()
        if (text === '') return
        props.onAsk(text)
        setDraft('')
    }

    return (
        <form
            onSubmit={submit}
            className="absolute bottom-6 left-1/2 z-[5] flex w-[336px] -translate-x-1/2 items-center gap-1 rounded-full bg-base-200 p-1 shadow-lg"
        >
            <button type="button" aria-label="Open chat panel" className="btn btn-ghost btn-circle btn-sm relative">
                <SlateIcon name="panel" />
                <span className="absolute top-0 right-0 size-2 rounded-full bg-error" aria-hidden="true" />
            </button>
            <input
                type="text"
                aria-label="Ask or search for anything"
                placeholder="Ask or search for anything"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="h-12 min-w-0 flex-1 rounded-full bg-base-100 px-4 text-base outline-none"
            />
            <button type="submit" aria-label="Send" className="btn btn-circle bg-accent/30">
                <SlateIcon name="send" />
            </button>
        </form>
    )
}
