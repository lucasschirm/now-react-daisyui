import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A text input whose value is kept in React state and shown below it.
function InputDemo({
    className,
    label,
    placeholder,
    disabled = false,
}: {
    className: string
    label: string
    placeholder: string
    disabled?: boolean
}): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <input
                type="text"
                className={className}
                aria-label={label}
                placeholder={placeholder}
                value={value}
                disabled={disabled}
                onChange={(event) => setValue(event.target.value)}
            />
            <p className="text-sm text-base-content/70">Value: {value === '' ? '(empty)' : value}</p>
        </div>
    )
}

const colorClasses = {
    neutral: 'input input-neutral',
    primary: 'input input-primary',
    secondary: 'input input-secondary',
    accent: 'input input-accent',
    info: 'input input-info',
    success: 'input input-success',
    warning: 'input input-warning',
    error: 'input input-error',
}

const sizeClasses = {
    xs: 'input input-xs',
    sm: 'input input-sm',
    md: 'input input-md',
    lg: 'input input-lg',
    xl: 'input input-xl',
}

export default function InputPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Input</h1>
                <p className="text-base-content/70">
                    A text input is the basic field for typing a single line of text. Each input here is controlled by React
                    state, and its value is shown below it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/input/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Input documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain text input.">
                <InputDemo className="input" label="Name" placeholder="Your name" />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the border and focus color.">
                <div className="flex flex-wrap gap-4">
                    <InputDemo className={colorClasses.neutral} label="Neutral" placeholder="Neutral" />
                    <InputDemo className={colorClasses.primary} label="Primary" placeholder="Primary" />
                    <InputDemo className={colorClasses.secondary} label="Secondary" placeholder="Secondary" />
                    <InputDemo className={colorClasses.accent} label="Accent" placeholder="Accent" />
                    <InputDemo className={colorClasses.info} label="Info" placeholder="Info" />
                    <InputDemo className={colorClasses.success} label="Success" placeholder="Success" />
                    <InputDemo className={colorClasses.warning} label="Warning" placeholder="Warning" />
                    <InputDemo className={colorClasses.error} label="Error" placeholder="Error" />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="flex flex-wrap items-start gap-4">
                    <InputDemo className={sizeClasses.xs} label="Extra small" placeholder="xs" />
                    <InputDemo className={sizeClasses.sm} label="Small" placeholder="sm" />
                    <InputDemo className={sizeClasses.md} label="Medium" placeholder="md" />
                    <InputDemo className={sizeClasses.lg} label="Large" placeholder="lg" />
                    <InputDemo className={sizeClasses.xl} label="Extra large" placeholder="xl" />
                </div>
            </DemoSection>

            <DemoSection title="Ghost and disabled" description="input-ghost removes the border. The disabled attribute blocks typing.">
                <div className="flex flex-wrap items-start gap-4">
                    <InputDemo className="input input-ghost" label="Ghost" placeholder="Ghost" />
                    <InputDemo className="input" label="Disabled" placeholder="Disabled" disabled />
                </div>
            </DemoSection>
        </div>
    )
}
