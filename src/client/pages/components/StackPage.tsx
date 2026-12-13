import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// The daisyUI stack lays its children on top of each other. The first child is the top card, and the others sit
// behind it, smaller and faded. The state is the order of the card indexes. A click moves the top card to the back,
// so the next card comes forward.
const cards = [
    { title: 'Inbox', body: 'Three unread messages', className: 'card grid place-items-center text-center shadow bg-primary text-primary-content' },
    { title: 'Calendar', body: 'Standup at 9:30', className: 'card grid place-items-center text-center shadow bg-secondary text-secondary-content' },
    { title: 'Tasks', body: 'Two items due today', className: 'card grid place-items-center text-center shadow bg-accent text-accent-content' },
]

function CardStack(): JSX.Element {
    const [order, setOrder] = useState(cards.map((_, index) => index))

    function cycle() {
        setOrder((current) => [...current.slice(1), current[0]])
    }

    const topTitle = cards[order[0]].title

    return (
        <div className="flex flex-col items-start gap-2">
            <button type="button" className="stack h-48 w-72 cursor-pointer" onClick={cycle} aria-label={`Top card is ${topTitle}. Click to show the next card.`}>
                {order.map((index) => (
                    <div key={cards[index].title} className={cards[index].className}>
                        <div className="card-body items-center justify-center">
                            <h2 className="card-title">{cards[index].title}</h2>
                            <p>{cards[index].body}</p>
                        </div>
                    </div>
                ))}
            </button>
            <p className="text-sm text-base-content/70" aria-live="polite">
                Top card: {topTitle}.
            </p>
        </div>
    )
}

export default function StackPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Stack</h1>
                <p className="text-base-content/70">
                    Puts elements on top of each other, with the cards behind the top one scaled down and faded. The stack
                    takes the first child as its top layer. Stack is pure CSS for the layout; the demo below adds a click handler
                    that cycles the cards.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/stack/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Stack documentation
                </a>
            </div>

            <DemoSection title="Cycle the cards" description="Click the stack to move the top card to the back and bring the next one forward.">
                <CardStack />
            </DemoSection>

            <DemoSection title="Alignment" description="stack-top, stack-start and stack-end move the cards to the other sides. stack-top is shown here.">
                <div className="stack stack-top w-48">
                    <div className="grid h-20 place-items-center rounded-box bg-primary text-primary-content">One</div>
                    <div className="grid h-20 place-items-center rounded-box bg-secondary text-secondary-content">Two</div>
                    <div className="grid h-20 place-items-center rounded-box bg-accent text-accent-content">Three</div>
                </div>
            </DemoSection>
        </div>
    )
}
