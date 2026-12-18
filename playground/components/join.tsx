import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Join is pure CSS: the join container groups its children and join-item removes the inner borders and radii.
// It works on buttons, inputs and selects. join-vertical stacks the group.

function ButtonsVariation(): JSX.Element {
    return (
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
    )
}

function InputWithButtonVariation(): JSX.Element {
    return (
        <div className="join">
            <input type="text" className="input join-item" placeholder="Search components" aria-label="Search components" />
            <button type="button" className="btn btn-primary join-item">
                Search
            </button>
        </div>
    )
}

function SelectAndInputVariation(): JSX.Element {
    return (
        <div className="join">
            <select className="select join-item w-32" aria-label="Currency">
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
            </select>
            <input type="number" className="input join-item w-40" placeholder="Amount" aria-label="Amount" />
        </div>
    )
}

function VerticalVariation(): JSX.Element {
    return (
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
    )
}

const join: PlaygroundComponent = {
    slug: 'join',
    name: 'Join',
    category: 'Layout',
    summary:
        'Groups buttons, inputs and selects into one connected control. Each child gets the join-item class, which joins its edges and rounds only the outer corners. Join is pure CSS, with no JavaScript.',
    docsUrl: 'https://daisyui.com/components/join/',
    variations: [
        {
            slug: 'buttons',
            name: 'Buttons',
            description: 'A row of buttons joined into one control.',
            Render: ButtonsVariation,
        },
        {
            slug: 'input-with-button',
            name: 'Input with button',
            description: 'An input and a button joined into a search bar.',
            Render: InputWithButtonVariation,
        },
        {
            slug: 'select-and-input',
            name: 'Select and input',
            description: 'A select joined to an input.',
            Render: SelectAndInputVariation,
        },
        {
            slug: 'vertical',
            name: 'Vertical',
            description: 'join-vertical stacks the group in a column.',
            Render: VerticalVariation,
        },
    ],
}

export default join
