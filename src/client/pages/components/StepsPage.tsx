import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const DOCS_URL = 'https://daisyui.com/components/steps/'

const ORDER_STEPS = ['Register', 'Choose plan', 'Purchase', 'Receive product'] as const

// Full class names only. The orientation is a separate class, and the step colors are listed in full.
const ORIENTATION_CLASS = {
    horizontal: 'steps steps-horizontal',
    vertical: 'steps steps-vertical',
} as const

// The count of completed steps drives the component. Steps before the count get step-primary.
// Next completes the following step, and Back un-completes the last one.
function StepsDemo({ className }: { className: string }): JSX.Element {
    const [completed, setCompleted] = useState(0)
    const total = ORDER_STEPS.length

    return (
        <div className="flex flex-col gap-4">
            <ul className={className}>
                {ORDER_STEPS.map((label, index) => (
                    <li key={label} className={index < completed ? 'step step-primary' : 'step'}>
                        {label}
                    </li>
                ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    className="btn btn-outline"
                    disabled={completed === 0}
                    onClick={() => setCompleted((count) => Math.max(0, count - 1))}
                >
                    Back
                </button>
                <button
                    type="button"
                    className="btn btn-primary"
                    disabled={completed === total}
                    onClick={() => setCompleted((count) => Math.min(total, count + 1))}
                >
                    Next
                </button>
                <span className="text-base-content/70">
                    {completed} of {total} steps completed
                </span>
            </div>
        </div>
    )
}

// Each color is shown with the daisyUI step color class and a number in the circle (data-content).
const COLOR_STEPS = [
    { label: 'Primary', className: 'step step-primary' },
    { label: 'Secondary', className: 'step step-secondary' },
    { label: 'Accent', className: 'step step-accent' },
    { label: 'Info', className: 'step step-info' },
    { label: 'Success', className: 'step step-success' },
    { label: 'Warning', className: 'step step-warning' },
    { label: 'Error', className: 'step step-error' },
] as const

export default function StepsPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Steps</h1>
                <p className="text-base-content/70">
                    Steps show progress through a sequence. A step with step-primary is completed. The horizontal
                    and vertical demos below use React state, so they need JavaScript. The color demo is CSS only.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI steps documentation
                </a>
            </header>

            <DemoSection title="Horizontal" description="Next and Back move the progress.">
                <StepsDemo className={ORIENTATION_CLASS.horizontal} />
            </DemoSection>

            <DemoSection title="Vertical" description="The same steps, stacked vertically.">
                <StepsDemo className={ORIENTATION_CLASS.vertical} />
            </DemoSection>

            <DemoSection title="Colors" description="Each step takes one daisyUI color class.">
                <ul className="steps">
                    {COLOR_STEPS.map((step, index) => (
                        <li key={step.label} className={step.className} data-content={String(index + 1)}>
                            {step.label}
                        </li>
                    ))}
                </ul>
            </DemoSection>
        </div>
    )
}
