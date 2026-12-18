import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A floating label sits inside the input and moves up when the field has focus or a value.
// The controlled input shows its value below the field.
function FloatingLabelDemo(): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <label className="floating-label">
                <span>Email</span>
                <input
                    type="email"
                    className="input input-md"
                    placeholder="mail@site.com"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                />
            </label>
            <p className="text-sm text-base-content/70">Value: {value === '' ? '(empty)' : value}</p>
        </div>
    )
}

// A prefix and a suffix are labels placed inside the input group.
function InputGroupDemo(): JSX.Element {
    const [amount, setAmount] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <label className="input">
                <span className="label">$</span>
                <input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                />
                <span className="label">USD</span>
            </label>
            <p className="text-sm text-base-content/70">Value: {amount === '' ? '(empty)' : amount + ' USD'}</p>
        </div>
    )
}

// A label placed before a field, as a URL prefix.
function PrefixDemo(): JSX.Element {
    const [slug, setSlug] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <label className="input">
                <span className="label">https://</span>
                <input
                    type="text"
                    placeholder="your-site.example"
                    value={slug}
                    onChange={(event) => setSlug(event.target.value)}
                />
            </label>
            <p className="text-sm text-base-content/70">Value: {slug === '' ? '(empty)' : 'https://' + slug}</p>
        </div>
    )
}

function FloatingLabelVariation(): JSX.Element {
    return <FloatingLabelDemo />
}

function PrefixAndSuffixVariation(): JSX.Element {
    return <InputGroupDemo />
}

function PrefixVariation(): JSX.Element {
    return <PrefixDemo />
}

const label: PlaygroundComponent = {
    slug: 'label',
    name: 'Label',
    category: 'Data input',
    summary:
        'A label is a small piece of text attached to a form control. Inside an input group it adds a prefix or suffix, and with floating-label it sits on the field edge until the field is used. The inputs here are controlled by React state.',
    docsUrl: 'https://daisyui.com/components/label/',
    variations: [
        {
            slug: 'floating-label',
            name: 'Floating label',
            description: 'The label floats above the field when it has a value.',
            Render: FloatingLabelVariation,
        },
        {
            slug: 'prefix-and-suffix',
            name: 'Prefix and suffix',
            description: 'The label class on a span inside an input group.',
            Render: PrefixAndSuffixVariation,
        },
        {
            slug: 'prefix',
            name: 'Prefix',
            description: 'A prefix label before the field.',
            Render: PrefixVariation,
        },
    ],
}

export default label
