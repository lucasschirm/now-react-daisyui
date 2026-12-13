import { useEffect, useState } from 'react'
import type { CSSProperties, JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const START_SECONDS = 3 * 3600 + 25 * 60 + 10

// daisyUI's countdown reads the number from the --value custom property, so the digits are set through
// style. The cast is needed because React types do not allow custom properties in CSSProperties.
function valueStyle(value: number): CSSProperties {
    return { '--value': value } as CSSProperties
}

export default function CountdownPage(): JSX.Element {
    const [remaining, setRemaining] = useState(START_SECONDS)

    // Tick once a second. The interval is cleared on unmount, so no timer outlives the page.
    useEffect(() => {
        const id = window.setInterval(() => {
            setRemaining((seconds) => (seconds > 0 ? seconds - 1 : 0))
        }, 1000)
        return () => window.clearInterval(id)
    }, [])

    const hours = Math.floor(remaining / 3600)
    const minutes = Math.floor((remaining % 3600) / 60)
    const seconds = remaining % 60

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Countdown</h1>
                <p className="text-base-content/70">
                    Shows a number that changes, such as time left on a timer. This page counts down once a second.
                    The digits come from React state, and the component is pure CSS plus a timer.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/countdown/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI countdown documentation
                </a>
            </div>

            <DemoSection title="Live countdown" description="Hours, minutes and seconds, ticking every second.">
                <div className="grid grid-flow-col gap-5 text-center auto-cols-max">
                    <div className="flex flex-col rounded-box bg-neutral p-2 text-neutral-content">
                        <span className="countdown font-mono text-5xl">
                            <span
                                style={valueStyle(hours)}
                                aria-live="polite"
                                aria-label={String(hours)}
                            >
                                {hours}
                            </span>
                        </span>
                        hours
                    </div>
                    <div className="flex flex-col rounded-box bg-neutral p-2 text-neutral-content">
                        <span className="countdown font-mono text-5xl">
                            <span
                                style={valueStyle(minutes)}
                                aria-live="polite"
                                aria-label={String(minutes)}
                            >
                                {minutes}
                            </span>
                        </span>
                        min
                    </div>
                    <div className="flex flex-col rounded-box bg-neutral p-2 text-neutral-content">
                        <span className="countdown font-mono text-5xl">
                            <span
                                style={valueStyle(seconds)}
                                aria-live="polite"
                                aria-label={String(seconds)}
                            >
                                {seconds}
                            </span>
                        </span>
                        sec
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
