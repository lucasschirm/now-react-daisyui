import { useState } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import { CHIPS, USER } from '../data'
import { SlateIcon } from '../icons'

// The Home page: a greeting, a large ask bar and three suggestion chips. Asking echoes the text back in a status line.
// The answer is not generated. The real chat is not part of this experience.
export default function HomeSection(props: { question: string | null; onAsk: (text: string) => void }): JSX.Element {
    const { question, onAsk } = props
    const [draft, setDraft] = useState('')

    function submit(value: string) {
        const text = value.trim()
        if (text === '') return
        onAsk(text)
        setDraft('')
    }

    function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        // Enter submits. Shift+Enter keeps the newline.
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            submit(draft)
        }
    }

    return (
        <div className="flex flex-col items-center gap-6 py-8">
            <h1 className="flex items-center gap-3 text-4xl leading-10 font-normal">
                <SlateIcon name="sparkle" size={32} />
                {`Hi ${USER.first}, Let's get it done!`}
            </h1>

            <form
                className="w-full max-w-[768px] rounded-[32px] bg-base-200 p-1 shadow-lg"
                onSubmit={(event) => {
                    event.preventDefault()
                    submit(draft)
                }}
            >
                <div className="flex h-24 flex-col rounded-[28px] bg-base-100 shadow-[0_0_8px_0_var(--color-base-200)]">
                    <textarea
                        aria-label="Ask or search for anything"
                        placeholder="Ask or search for anything"
                        rows={1}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={onKeyDown}
                        className="resize-none border-0 bg-transparent px-4 pt-3 text-base leading-6 outline-none"
                    />
                    <div className="mt-auto flex items-center justify-between px-2 pb-2">
                        <button type="button" aria-label="Add" className="btn btn-ghost btn-circle btn-sm">
                            <SlateIcon name="plus" />
                        </button>
                        <button type="button" aria-label="Voice input" className="btn btn-circle btn-accent">
                            <SlateIcon name="mic" />
                        </button>
                    </div>
                </div>
            </form>

            <div className="flex flex-wrap justify-center gap-2">
                {CHIPS.map((chip) => (
                    <button
                        key={chip}
                        type="button"
                        onClick={() => submit(chip)}
                        className="h-9 rounded-2xl bg-secondary px-4 py-2 text-sm leading-6 transition-colors duration-200 ease-linear hover:bg-[color-mix(in_oklab,var(--color-secondary),black_10%)] motion-reduce:transition-none"
                    >
                        {chip}
                    </button>
                ))}
            </div>

            {question ? (
                <div role="status" className="alert w-full max-w-[768px]">
                    You asked: {question}
                </div>
            ) : null}
        </div>
    )
}
