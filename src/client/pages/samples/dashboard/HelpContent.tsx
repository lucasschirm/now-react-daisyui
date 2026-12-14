import { useEffect, useRef } from 'react'
import type { JSX } from 'react'
import { CircleHelp, X } from 'lucide-react'
import { HELP, type HelpTopic } from './incidents'

const TOPICS: HelpTopic[] = ['page', 'open', 'critical', 'sla', 'target']

// The help drawer's body: the topic's copy, then buttons for the other topics.
export default function HelpContent({
    topic,
    onTopic,
    onClose,
}: {
    topic: HelpTopic
    onTopic: (topic: HelpTopic) => void
    onClose: () => void
}): JSX.Element {
    const help = HELP[topic]
    const others = TOPICS.filter((name) => name !== topic)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const shownTopic = useRef(topic)

    // Switching topic removes the clicked button, so focus moves to the new heading. Opening the drawer leaves focus to DetailDrawer.
    useEffect(() => {
        if (shownTopic.current === topic) return
        shownTopic.current = topic
        headingRef.current?.focus()
    }, [topic])

    return (
        <>
            <header className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-10 flex-none items-center justify-center rounded-full bg-secondary text-secondary-content"
                    >
                        <CircleHelp size={20} aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col">
                        <span className="text-xs font-semibold text-base-content/70">Help</span>
                        <h2 id="dashboard-help-title" ref={headingRef} tabIndex={-1} className="text-xl leading-tight font-bold">
                            {help.title}
                        </h2>
                    </div>
                </div>
                <button type="button" className="btn btn-ghost btn-circle" aria-label="Close help" data-drawer-close onClick={onClose}>
                    <X size={20} aria-hidden="true" />
                </button>
            </header>

            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-6">
                <p>{help.intro}</p>
                {help.sections.map((section) => (
                    <section key={section.heading} className="flex flex-col gap-1.5">
                        <h3 className="font-bold">{section.heading}</h3>
                        <p className="text-base-content/70">{section.body}</p>
                    </section>
                ))}

                <nav aria-label="Other help topics" className="flex flex-col gap-2 border-t border-base-300 pt-4">
                    <h3 className="text-xs font-semibold text-base-content/70">Other topics</h3>
                    <ul className="flex flex-wrap gap-2">
                        {others.map((name) => (
                            <li key={name}>
                                <button type="button" className="btn btn-sm btn-outline" onClick={() => onTopic(name)}>
                                    {HELP[name].label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </>
    )
}
