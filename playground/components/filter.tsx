import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

const categories = ['Books', 'Films', 'Music', 'Games']

// A filter is a row of radio buttons styled as buttons. The reset button is an input of type reset, which clears the
// form. onReset clears the React state too, so the selection and the page value always match.
function FilterDemo({ name, options }: { name: string; options: string[] }): JSX.Element {
    const [selected, setSelected] = useState<string | null>(null)
    return (
        <div className="flex flex-col items-start gap-3">
            <form className="filter" onReset={() => setSelected(null)}>
                <input className="btn btn-square filter-reset" type="reset" value="×" aria-label="Clear filter" />
                {options.map((option) => (
                    <input
                        key={option}
                        className="btn"
                        type="radio"
                        name={name}
                        aria-label={option}
                        checked={selected === option}
                        onChange={() => setSelected(option)}
                    />
                ))}
            </form>
            <p className="text-sm text-base-content/70">Value: {selected ?? 'none selected'}</p>
        </div>
    )
}

// A filter with buttons in the colors daisyUI provides. The selected button takes the color.
function ColorFilterDemo(): JSX.Element {
    const [selected, setSelected] = useState<string | null>('Sales')
    const options = ['Sales', 'Returns', 'Refunds']
    return (
        <div className="flex flex-col items-start gap-3">
            <form className="filter" onReset={() => setSelected(null)}>
                <input className="btn btn-square filter-reset" type="reset" value="×" aria-label="Clear filter" />
                {options.map((option) => (
                    <input
                        key={option}
                        className="btn btn-primary"
                        type="radio"
                        name="filter-color"
                        aria-label={option}
                        checked={selected === option}
                        onChange={() => setSelected(option)}
                    />
                ))}
            </form>
            <p className="text-sm text-base-content/70">Value: {selected ?? 'none selected'}</p>
        </div>
    )
}

function DefaultVariation(): JSX.Element {
    return <FilterDemo name="filter-category" options={categories} />
}

function ColoredVariation(): JSX.Element {
    return <ColorFilterDemo />
}

const filter: PlaygroundComponent = {
    slug: 'filter',
    name: 'Filter',
    category: 'Data input',
    summary:
        'A filter is a set of buttons where one is chosen at a time. The reset button, shown as a cross, clears the choice. Each filter here is controlled by React state, and the selected value is shown below it.',
    docsUrl: 'https://daisyui.com/components/filter/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'Pick a category. Press the cross to clear the selection.',
            Render: DefaultVariation,
        },
        {
            slug: 'colored',
            name: 'Colored',
            description: 'btn-primary on each option. The checked option uses the color.',
            Render: ColoredVariation,
        },
    ],
}

export default filter
