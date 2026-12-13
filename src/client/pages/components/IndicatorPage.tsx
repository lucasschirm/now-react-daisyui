import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Indicator is pure CSS. The indicator-item is absolutely positioned on the corner or edge named by its classes.
// Each placement is a full class string, so the page has no template-built class names.
const placements = [
    { label: 'Top end (default)', className: 'indicator-item badge badge-primary' },
    { label: 'Top start', className: 'indicator-item indicator-start badge badge-primary' },
    { label: 'Top center', className: 'indicator-item indicator-center badge badge-primary' },
    { label: 'Bottom end', className: 'indicator-item indicator-bottom indicator-end badge badge-primary' },
    { label: 'Bottom start', className: 'indicator-item indicator-bottom indicator-start badge badge-primary' },
    { label: 'Middle end', className: 'indicator-item indicator-middle indicator-end badge badge-primary' },
] as const

export default function IndicatorPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Indicator</h1>
                <p className="text-base-content/70">
                    A small badge or status dot pinned to the corner or edge of another element. The indicator wrapper
                    holds the content, and an indicator-item sits on top of it. Indicator is pure CSS, with no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/indicator/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Indicator documentation
                </a>
            </div>

            <DemoSection title="Badge" description="A count pinned to the top end corner.">
                <div className="indicator">
                    <span className="indicator-item badge badge-secondary">99+</span>
                    <div className="grid h-24 w-40 place-items-center rounded-box bg-base-200">Inbox</div>
                </div>
            </DemoSection>

            <DemoSection title="Placements" description="The indicator-item classes choose the corner or edge.">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                    {placements.map((placement) => (
                        <div key={placement.label} className="flex flex-col items-center gap-2">
                            <div className="indicator">
                                <span className={placement.className}>New</span>
                                <div className="grid h-20 w-28 place-items-center rounded-box bg-base-200 text-sm">Card</div>
                            </div>
                            <span className="text-xs text-base-content/70">{placement.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Status dot" description="A status indicator with a color, used next to an avatar.">
                <div className="indicator">
                    <span className="indicator-item status status-success"></span>
                    <div className="grid h-16 w-16 place-items-center rounded-full bg-base-300">AB</div>
                </div>
            </DemoSection>
        </div>
    )
}
