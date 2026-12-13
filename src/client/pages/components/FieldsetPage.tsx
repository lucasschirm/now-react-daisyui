import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A fieldset groups related form fields under a legend. The input inside it is controlled, and its value is shown below.
function FieldsetCard({ disabled = false, initialTitle }: { disabled?: boolean; initialTitle: string }): JSX.Element {
    const [title, setTitle] = useState(initialTitle)
    return (
        <fieldset className="fieldset w-xs rounded-box border border-base-300 bg-base-200 p-4" disabled={disabled}>
            <legend className="fieldset-legend">Page options</legend>
            <label className="fieldset-label" htmlFor={disabled ? 'fieldset-title-disabled' : 'fieldset-title'}>
                Title
            </label>
            <input
                id={disabled ? 'fieldset-title-disabled' : 'fieldset-title'}
                type="text"
                className="input w-full"
                placeholder="Page title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
            />
            <p className="fieldset-label">Value: {title === '' ? '(empty)' : title}</p>
        </fieldset>
    )
}

export default function FieldsetPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Fieldset</h1>
                <p className="text-base-content/70">
                    A fieldset groups related form controls under a legend. The fieldset adds spacing between its children, and
                    the legend and labels are styled by daisyUI classes. The input in each card is controlled by React state.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/fieldset/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Fieldset documentation
                </a>
            </div>

            <DemoSection title="Card" description="A fieldset with a border, a background and a legend.">
                <FieldsetCard initialTitle="Quarterly report" />
            </DemoSection>

            <DemoSection title="Disabled" description="A disabled fieldset disables every control inside it.">
                <FieldsetCard disabled initialTitle="Locked title" />
            </DemoSection>

            <DemoSection title="Plain" description="The fieldset class alone, without the card styling.">
                <fieldset className="fieldset w-xs">
                    <legend className="fieldset-legend">Account</legend>
                    <label className="fieldset-label" htmlFor="fieldset-plain-email">
                        Email
                    </label>
                    <input id="fieldset-plain-email" type="email" className="input w-full" placeholder="mail@site.com" />
                    <p className="fieldset-label">Optional. We never share it.</p>
                </fieldset>
            </DemoSection>
        </div>
    )
}
