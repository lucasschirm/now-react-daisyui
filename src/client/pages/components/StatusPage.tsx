import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// status is CSS only. It draws a small dot that signals a state. Pair it with text so the meaning is not only in color.
const colors = [
    { label: 'Primary', className: 'status status-primary' },
    { label: 'Secondary', className: 'status status-secondary' },
    { label: 'Accent', className: 'status status-accent' },
    { label: 'Info', className: 'status status-info' },
    { label: 'Success', className: 'status status-success' },
    { label: 'Warning', className: 'status status-warning' },
    { label: 'Error', className: 'status status-error' },
    { label: 'Neutral', className: 'status status-neutral' },
]

const sizes = [
    { label: 'Extra small', className: 'status status-success status-xs' },
    { label: 'Small', className: 'status status-success status-sm' },
    { label: 'Medium', className: 'status status-success status-md' },
    { label: 'Large', className: 'status status-success status-lg' },
    { label: 'Extra large', className: 'status status-success status-xl' },
]

const states = [
    { label: 'Online', className: 'status status-success' },
    { label: 'Away', className: 'status status-warning' },
    { label: 'Offline', className: 'status status-neutral' },
    { label: 'Failed', className: 'status status-error' },
]

export default function StatusPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Status</h1>
                <p className="text-base-content/70">
                    A small dot that shows a status, such as online or failed. It is a plain element with no text of its
                    own, so put a label beside it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/status/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Status
                </a>
            </div>

            <DemoSection title="Colors" description="Each color has its own status-* class.">
                <div className="flex flex-wrap gap-6">
                    {colors.map((color) => (
                        <div key={color.label} className="flex items-center gap-2">
                            <span className={color.className} aria-hidden="true" />
                            <span>{color.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="Five sizes. The dot grows with the size class.">
                <div className="flex flex-wrap items-center gap-6">
                    {sizes.map((size) => (
                        <div key={size.label} className="flex items-center gap-2">
                            <span className={size.className} aria-hidden="true" />
                            <span>{size.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="States" description="A status next to a label, as it appears in a list of services.">
                <ul className="flex flex-col gap-2">
                    {states.map((state) => (
                        <li key={state.label} className="flex items-center gap-2">
                            <span className={state.className} aria-hidden="true" />
                            <span>{state.label}</span>
                        </li>
                    ))}
                </ul>
            </DemoSection>
        </div>
    )
}
