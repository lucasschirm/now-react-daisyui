import { useState } from 'react'
import type { ChangeEvent, CSSProperties, JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// daisyUI draws the ring from the --value custom property (0 to 100). It is set through `style`, which is the
// documented way to drive it and the one inline style on this page. Size and thickness use Tailwind arbitrary
// properties, so they stay full class names.
const valueStyle = (value: number) => ({ '--value': value }) as CSSProperties

export default function RadialProgressPage(): JSX.Element {
    const [value, setValue] = useState(40)

    function onChange(event: ChangeEvent<HTMLInputElement>) {
        setValue(Number(event.target.value))
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Radial progress</h1>
                <p className="text-base-content/70">
                    A circular progress indicator. The ring is driven by the <code>--value</code> custom property, set with a
                    style attribute. That is the one inline style on this page, and it is how daisyUI expects the value to be passed.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/radial-progress/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Radial progress documentation
                </a>
            </div>

            <DemoSection title="Interactive" description="Move the slider. The ring and the number follow it.">
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                    <div
                        className="radial-progress text-primary [--size:8rem] [--thickness:0.75rem]"
                        style={valueStyle(value)}
                        role="progressbar"
                        aria-valuenow={value}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Radial progress"
                    >
                        {value}%
                    </div>
                    <div className="flex w-full items-center gap-4">
                        <input
                            type="range"
                            className="range range-primary"
                            min={0}
                            max={100}
                            value={value}
                            onChange={onChange}
                            aria-label="Radial progress value"
                        />
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The ring takes the text colour of its element.">
                <div className="flex flex-wrap items-center gap-6">
                    <div className="radial-progress text-primary" style={valueStyle(70)} role="progressbar" aria-valuenow={70} aria-label="Primary radial progress">
                        70%
                    </div>
                    <div className="radial-progress text-secondary" style={valueStyle(70)} role="progressbar" aria-valuenow={70} aria-label="Secondary radial progress">
                        70%
                    </div>
                    <div className="radial-progress text-accent" style={valueStyle(70)} role="progressbar" aria-valuenow={70} aria-label="Accent radial progress">
                        70%
                    </div>
                    <div className="radial-progress text-success" style={valueStyle(70)} role="progressbar" aria-valuenow={70} aria-label="Success radial progress">
                        70%
                    </div>
                    <div className="radial-progress text-error" style={valueStyle(70)} role="progressbar" aria-valuenow={70} aria-label="Error radial progress">
                        70%
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Sizes and thickness" description="Size and thickness are Tailwind arbitrary properties (--size, --thickness).">
                <div className="flex flex-wrap items-center gap-6">
                    <div className="radial-progress text-primary [--size:3rem] [--thickness:0.25rem]" style={valueStyle(60)} role="progressbar" aria-valuenow={60} aria-label="Small radial progress">
                        60%
                    </div>
                    <div className="radial-progress text-primary [--size:5rem]" style={valueStyle(60)} role="progressbar" aria-valuenow={60} aria-label="Medium radial progress">
                        60%
                    </div>
                    <div className="radial-progress text-primary [--size:8rem] [--thickness:1rem]" style={valueStyle(60)} role="progressbar" aria-valuenow={60} aria-label="Large radial progress">
                        60%
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
