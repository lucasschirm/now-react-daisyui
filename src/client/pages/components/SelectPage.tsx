import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

const frameworks = ['React', 'Vue', 'Svelte', 'Angular']

// A select whose chosen option is kept in React state and shown below it.
function SelectDemo({ className, label, disabled = false }: { className: string; label: string; disabled?: boolean }): JSX.Element {
    const [value, setValue] = useState(frameworks[0])
    return (
        <div className="flex flex-col items-start gap-2">
            <select
                className={className}
                aria-label={label}
                value={value}
                disabled={disabled}
                onChange={(event) => setValue(event.target.value)}
            >
                {frameworks.map((framework) => (
                    <option key={framework} value={framework}>
                        {framework}
                    </option>
                ))}
            </select>
            <p className="text-sm text-base-content/70">Value: {value}</p>
        </div>
    )
}

const colorClasses = {
    neutral: 'select select-neutral',
    primary: 'select select-primary',
    secondary: 'select select-secondary',
    accent: 'select select-accent',
    info: 'select select-info',
    success: 'select select-success',
    warning: 'select select-warning',
    error: 'select select-error',
}

const sizeClasses = {
    xs: 'select select-xs',
    sm: 'select select-sm',
    md: 'select select-md',
    lg: 'select select-lg',
    xl: 'select select-xl',
}

export default function SelectPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Select</h1>
                <p className="text-base-content/70">
                    A select is a native dropdown for picking one option from a list. Each select here is controlled by React
                    state, and its value is shown below it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/select/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Select documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain select.">
                <SelectDemo className="select" label="Framework" />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the border and focus color.">
                <div className="flex flex-wrap gap-4">
                    <SelectDemo className={colorClasses.neutral} label="Neutral" />
                    <SelectDemo className={colorClasses.primary} label="Primary" />
                    <SelectDemo className={colorClasses.secondary} label="Secondary" />
                    <SelectDemo className={colorClasses.accent} label="Accent" />
                    <SelectDemo className={colorClasses.info} label="Info" />
                    <SelectDemo className={colorClasses.success} label="Success" />
                    <SelectDemo className={colorClasses.warning} label="Warning" />
                    <SelectDemo className={colorClasses.error} label="Error" />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="flex flex-wrap items-start gap-4">
                    <SelectDemo className={sizeClasses.xs} label="Extra small" />
                    <SelectDemo className={sizeClasses.sm} label="Small" />
                    <SelectDemo className={sizeClasses.md} label="Medium" />
                    <SelectDemo className={sizeClasses.lg} label="Large" />
                    <SelectDemo className={sizeClasses.xl} label="Extra large" />
                </div>
            </DemoSection>

            <DemoSection title="Ghost and disabled" description="select-ghost removes the border. The disabled attribute blocks changes.">
                <div className="flex flex-wrap items-start gap-4">
                    <SelectDemo className="select select-ghost" label="Ghost" />
                    <SelectDemo className="select" label="Disabled" disabled />
                </div>
            </DemoSection>
        </div>
    )
}
