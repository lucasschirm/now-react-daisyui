import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

export default function CollapsePage(): JSX.Element {
    // Controlled checkbox: the state is kept in React, so the text below can show it.
    const [detailsOpen, setDetailsOpen] = useState(false)

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Collapse</h1>
                <p className="text-base-content/70">
                    A panel that shows or hides its content when the title is clicked. Collapse is CSS. The toggle
                    example keeps its open state in React so the page can show it. For several items where only one
                    is open at a time, see the Accordion page.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/collapse/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI collapse documentation
                </a>
            </div>

            <DemoSection
                title="Toggle with React state"
                description="A checkbox inside the collapse holds the open state. Click the title to toggle it."
            >
                <div className="collapse max-w-xl border border-base-300 bg-base-200">
                    <input
                        type="checkbox"
                        aria-label="Toggle details"
                        checked={detailsOpen}
                        onChange={(event) => setDetailsOpen(event.target.checked)}
                    />
                    <div className="collapse-title font-semibold">Shipping details</div>
                    <div className="collapse-content text-sm">
                        <p>Orders ship within two business days. Tracking arrives by email.</p>
                    </div>
                </div>
                <p data-testid="collapse-state" className="text-base-content/70">
                    State: {detailsOpen ? 'open' : 'closed'}
                </p>
            </DemoSection>

            <DemoSection title="Arrow and plus icons" description="collapse-arrow and collapse-plus add an icon to the title.">
                <div className="flex flex-col gap-3 max-w-xl">
                    <div className="collapse collapse-arrow border border-base-300 bg-base-200">
                        <input type="checkbox" aria-label="Arrow collapse" />
                        <div className="collapse-title font-semibold">Arrow icon</div>
                        <div className="collapse-content text-sm">The arrow turns when the content opens.</div>
                    </div>
                    <div className="collapse collapse-plus border border-base-300 bg-base-200">
                        <input type="checkbox" aria-label="Plus collapse" />
                        <div className="collapse-title font-semibold">Plus icon</div>
                        <div className="collapse-content text-sm">The plus becomes a minus when the content opens.</div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection
                title="Fixed states"
                description="collapse-open shows the content and cannot close. collapse-close hides it and cannot open."
            >
                <div className="flex flex-col gap-3 max-w-xl">
                    <div className="collapse collapse-open border border-base-300 bg-base-200">
                        <div className="collapse-title font-semibold">Always open</div>
                        <div className="collapse-content text-sm">This content is shown by the class alone.</div>
                    </div>
                    <div className="collapse collapse-close border border-base-300 bg-base-200">
                        <div className="collapse-title font-semibold">Always closed</div>
                        <div className="collapse-content text-sm">This content is never shown.</div>
                    </div>
                </div>
            </DemoSection>

        </div>
    )
}
