import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const ITEMS = [
    { id: 'first', title: 'What is an accordion?', body: 'A stack of panels where only one panel is open at a time.' },
    { id: 'second', title: 'How does one-open work?', body: 'Each item is a collapse with a radio input. The radios share one name, so the browser allows one checked item.' },
    { id: 'third', title: 'Can every item be closed?', body: 'Not with radios: once one is open, picking another closes the first. Use checkboxes for independent panels.' },
]

// Full class strings for each icon style, so Tailwind sees every class.
const variants = [
    { label: 'Arrow icon', className: 'collapse collapse-arrow border border-base-300 bg-base-200' },
    { label: 'Plus icon', className: 'collapse collapse-plus border border-base-300 bg-base-200' },
]

// One accordion. The radios share `name`, which is what makes only one item open at a time.
// React state keeps the open item, so the page can show which one is open.
function Accordion({ name, className }: { name: string; className: string }): JSX.Element {
    const [openId, setOpenId] = useState<string | null>(null)
    return (
        <div className="flex max-w-xl flex-col gap-2">
            {ITEMS.map((item) => (
                <div key={item.id} className={className}>
                    <input
                        type="radio"
                        name={name}
                        aria-label={item.title}
                        checked={openId === item.id}
                        onChange={() => setOpenId(item.id)}
                    />
                    <div className="collapse-title font-semibold">{item.title}</div>
                    <div className="collapse-content text-sm">{item.body}</div>
                </div>
            ))}
            <p data-testid={`${name}-state`} className="text-base-content/70">
                Open item: {openId ?? 'none'}
            </p>
        </div>
    )
}

export default function AccordionPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Accordion</h1>
                <p className="text-base-content/70">
                    A group of collapse items where one item is open at a time. Opening an item closes the others. The
                    open state is CSS (radio inputs that share a name); React only reads it for the text below each group.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/accordion/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI accordion documentation
                </a>
            </div>

            <DemoSection title="Arrow icon" description="Each item has collapse-arrow. Pick one; the others close.">
                <Accordion name="accordion-arrow-demo" className={variants[0].className} />
            </DemoSection>

            <DemoSection title="Plus icon" description="Each item has collapse-plus. The plus turns into a minus when open.">
                <Accordion name="accordion-plus-demo" className={variants[1].className} />
            </DemoSection>
        </div>
    )
}
