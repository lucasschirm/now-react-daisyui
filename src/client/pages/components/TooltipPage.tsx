import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// The tooltip text is in data-tip, and the position is a tooltip-* class. Each tooltip wraps a focusable button,
// so daisyUI shows the tip on keyboard focus as well as on hover.
const POSITIONS = [
    { label: 'Top', className: 'tooltip tooltip-top', tip: 'Shown above' },
    { label: 'Bottom', className: 'tooltip tooltip-bottom', tip: 'Shown below' },
    { label: 'Left', className: 'tooltip tooltip-left', tip: 'Shown to the left' },
    { label: 'Right', className: 'tooltip tooltip-right', tip: 'Shown to the right' },
]

const COLORS = [
    { label: 'Primary', className: 'tooltip tooltip-primary' },
    { label: 'Secondary', className: 'tooltip tooltip-secondary' },
    { label: 'Accent', className: 'tooltip tooltip-accent' },
    { label: 'Info', className: 'tooltip tooltip-info' },
    { label: 'Success', className: 'tooltip tooltip-success' },
    { label: 'Warning', className: 'tooltip tooltip-warning' },
    { label: 'Error', className: 'tooltip tooltip-error' },
]

export default function TooltipPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Tooltip</h1>
                <p className="text-base-content/70">
                    A short hint that appears when the user hovers over an element or focuses it with the keyboard. It is pure
                    CSS, so the page needs no JavaScript. Tab to a button to see the focus case.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/tooltip/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Tooltip documentation
                </a>
            </div>

            <DemoSection title="Positions" description="Hover or Tab to each button.">
                <div className="flex flex-wrap items-center justify-center gap-6 py-12">
                    {POSITIONS.map((position) => (
                        <div key={position.label} className={position.className} data-tip={position.tip}>
                            <button type="button" className="btn">
                                {position.label}
                            </button>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The tip takes a colour modifier.">
                <div className="flex flex-wrap items-center justify-center gap-6 py-12">
                    {COLORS.map((color) => (
                        <div key={color.label} className={color.className} data-tip={color.label}>
                            <button type="button" className="btn btn-sm">
                                {color.label}
                            </button>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Always open" description="tooltip-open keeps the tip visible without hover or focus.">
                <div className="flex justify-center py-12">
                    <div className="tooltip tooltip-open tooltip-top" data-tip="Always visible">
                        <button type="button" className="btn">
                            Open tooltip
                        </button>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
