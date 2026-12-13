import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Join is pure CSS: the join container groups its children and join-item removes the inner borders and radii.
// It works on buttons, inputs and selects. join-vertical stacks the group.
export default function JoinPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Join</h1>
                <p className="text-base-content/70">
                    Groups buttons, inputs and selects into one connected control. Each child gets the join-item class, which
                    joins its edges and rounds only the outer corners. Join is pure CSS, with no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/join/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Join documentation
                </a>
            </div>

            <DemoSection title="Buttons" description="A row of buttons joined into one control.">
                <div className="join">
                    <button type="button" className="btn join-item">
                        Day
                    </button>
                    <button type="button" className="btn join-item">
                        Week
                    </button>
                    <button type="button" className="btn join-item">
                        Month
                    </button>
                </div>
            </DemoSection>

            <DemoSection title="Input with button" description="An input and a button joined into a search bar.">
                <div className="join">
                    <input type="text" className="input join-item" placeholder="Search components" aria-label="Search components" />
                    <button type="button" className="btn btn-primary join-item">
                        Search
                    </button>
                </div>
            </DemoSection>

            <DemoSection title="Select and input" description="A select joined to an input.">
                <div className="join">
                    <select className="select join-item w-32" aria-label="Currency">
                        <option>USD</option>
                        <option>EUR</option>
                        <option>GBP</option>
                    </select>
                    <input type="number" className="input join-item w-40" placeholder="Amount" aria-label="Amount" />
                </div>
            </DemoSection>

            <DemoSection title="Vertical" description="join-vertical stacks the group in a column.">
                <div className="join join-vertical">
                    <button type="button" className="btn join-item">
                        Top
                    </button>
                    <button type="button" className="btn join-item">
                        Middle
                    </button>
                    <button type="button" className="btn join-item">
                        Bottom
                    </button>
                </div>
            </DemoSection>
        </div>
    )
}
