import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A range slider whose value is kept in React state and shown next to it.
function RangeDemo({
    className,
    label,
    min = 0,
    max = 100,
    step = 1,
    initial,
    disabled = false,
}: {
    className: string
    label: string
    min?: number
    max?: number
    step?: number
    initial: number
    disabled?: boolean
}): JSX.Element {
    const [value, setValue] = useState(initial)
    return (
        <div className="flex flex-col gap-2">
            <input
                type="range"
                className={className}
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={value}
                disabled={disabled}
                onChange={(event) => setValue(Number(event.target.value))}
            />
            <p className="text-sm text-base-content/70">
                {label}: Value: {value}
            </p>
        </div>
    )
}

const colorClasses = {
    neutral: 'range range-neutral',
    primary: 'range range-primary',
    secondary: 'range range-secondary',
    accent: 'range range-accent',
    info: 'range range-info',
    success: 'range range-success',
    warning: 'range range-warning',
    error: 'range range-error',
}

const sizeClasses = {
    xs: 'range range-xs',
    sm: 'range range-sm',
    md: 'range range-md',
    lg: 'range range-lg',
    xl: 'range range-xl',
}

export default function RangePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Range</h1>
                <p className="text-base-content/70">
                    A range slider picks a number between a minimum and a maximum. Each slider here is controlled by React
                    state, and its value is shown beside it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/range/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Range documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain range from 0 to 100.">
                <RangeDemo className="range" label="Volume" initial={40} />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the thumb and the filled track.">
                <div className="flex flex-col gap-4">
                    <RangeDemo className={colorClasses.neutral} label="Neutral" initial={30} />
                    <RangeDemo className={colorClasses.primary} label="Primary" initial={40} />
                    <RangeDemo className={colorClasses.secondary} label="Secondary" initial={50} />
                    <RangeDemo className={colorClasses.accent} label="Accent" initial={60} />
                    <RangeDemo className={colorClasses.info} label="Info" initial={70} />
                    <RangeDemo className={colorClasses.success} label="Success" initial={80} />
                    <RangeDemo className={colorClasses.warning} label="Warning" initial={20} />
                    <RangeDemo className={colorClasses.error} label="Error" initial={10} />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="flex flex-col gap-4">
                    <RangeDemo className={sizeClasses.xs} label="Extra small" initial={25} />
                    <RangeDemo className={sizeClasses.sm} label="Small" initial={35} />
                    <RangeDemo className={sizeClasses.md} label="Medium" initial={45} />
                    <RangeDemo className={sizeClasses.lg} label="Large" initial={55} />
                    <RangeDemo className={sizeClasses.xl} label="Extra large" initial={65} />
                </div>
            </DemoSection>

            <DemoSection title="Steps" description="A step of 10 snaps the value to multiples of 10.">
                <RangeDemo className="range range-primary" label="Step of 10" min={0} max={100} step={10} initial={50} />
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks changes.">
                <RangeDemo className="range range-primary" label="Disabled" initial={60} disabled />
            </DemoSection>
        </div>
    )
}
