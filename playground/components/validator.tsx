import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// daisyUI's validator shows its hint from the browser's own validation state (:user-invalid after the user has
// interacted with the field). No custom CSS and no custom JavaScript check: the input's native constraints do the work.
function EmailValidator(): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <label className="input validator">
                <input
                    type="email"
                    placeholder="mail@site.com"
                    required
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                />
            </label>
            <p className="validator-hint">Enter a valid email address</p>
            <p className="text-sm text-base-content/70">Value: {value === '' ? '(empty)' : value}</p>
        </div>
    )
}

// A number between 1 and 10. The native min and max attributes set the valid range.
function NumberValidator(): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <input
                type="number"
                className="input validator"
                placeholder="1 to 10"
                min={1}
                max={10}
                required
                value={value}
                onChange={(event) => setValue(event.target.value)}
            />
            <p className="validator-hint">Must be between 1 and 10</p>
            <p className="text-sm text-base-content/70">Value: {value === '' ? '(empty)' : value}</p>
        </div>
    )
}

// A pattern that accepts only lowercase letters, digits and dashes, for a short username.
function PatternValidator(): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <input
                type="text"
                className="input validator"
                placeholder="username"
                pattern="[a-z0-9-]+"
                required
                value={value}
                onChange={(event) => setValue(event.target.value)}
            />
            <p className="validator-hint">Use only lowercase letters, digits and dashes</p>
            <p className="text-sm text-base-content/70">Value: {value === '' ? '(empty)' : value}</p>
        </div>
    )
}

function EmailVariation(): JSX.Element {
    return <EmailValidator />
}

function NumberRangeVariation(): JSX.Element {
    return <NumberValidator />
}

function PatternVariation(): JSX.Element {
    return <PatternValidator />
}

const validator: PlaygroundComponent = {
    slug: 'validator',
    name: 'Validator',
    category: 'Data input',
    summary:
        "A validator pairs an input with a hint. The hint is shown only while the input is invalid. daisyUI uses the browser's validation state (:user-invalid, which applies once the user has changed the field), so the input's own type, required, min, max and pattern attributes decide what is valid. No custom CSS is used.",
    docsUrl: 'https://daisyui.com/components/validator/',
    variations: [
        {
            slug: 'email',
            name: 'Email',
            description: 'Type an address without an @ sign, then leave the field to see the hint.',
            Render: EmailVariation,
        },
        {
            slug: 'number-range',
            name: 'Number range',
            description: 'Type a number outside 1 to 10 to see the hint.',
            Render: NumberRangeVariation,
        },
        {
            slug: 'pattern',
            name: 'Pattern',
            description: 'Type an uppercase letter or a space to see the hint.',
            Render: PatternVariation,
        },
    ],
}

export default validator
