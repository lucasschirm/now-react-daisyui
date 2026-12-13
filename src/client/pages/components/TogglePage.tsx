import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A toggle is a checkbox styled as a switch. Its value is kept in React state and shown next to it.
function ToggleDemo({ className, label, disabled = false }: { className: string; label: string; disabled?: boolean }): JSX.Element {
    const [checked, setChecked] = useState(false)
    return (
        <label className="flex items-center gap-3">
            <input
                type="checkbox"
                className={className}
                aria-label={label}
                checked={checked}
                disabled={disabled}
                onChange={(event) => setChecked(event.target.checked)}
            />
            <span>{label}</span>
            <span className="text-sm text-base-content/70">Value: {checked ? 'on' : 'off'}</span>
        </label>
    )
}

const colorClasses = {
    neutral: 'toggle toggle-neutral',
    primary: 'toggle toggle-primary',
    secondary: 'toggle toggle-secondary',
    accent: 'toggle toggle-accent',
    info: 'toggle toggle-info',
    success: 'toggle toggle-success',
    warning: 'toggle toggle-warning',
    error: 'toggle toggle-error',
}

const sizeClasses = {
    xs: 'toggle toggle-xs',
    sm: 'toggle toggle-sm',
    md: 'toggle toggle-md',
    lg: 'toggle toggle-lg',
    xl: 'toggle toggle-xl',
}

export default function TogglePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Toggle</h1>
                <p className="text-base-content/70">
                    A toggle is a switch for an on or off setting. It uses a checkbox underneath, so the value is the checked
                    state. Each toggle here is controlled by React state.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/toggle/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Toggle documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain toggle with a label.">
                <ToggleDemo className="toggle" label="Notifications" />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the on color.">
                <div className="flex flex-col gap-3">
                    <ToggleDemo className={colorClasses.neutral} label="Neutral" />
                    <ToggleDemo className={colorClasses.primary} label="Primary" />
                    <ToggleDemo className={colorClasses.secondary} label="Secondary" />
                    <ToggleDemo className={colorClasses.accent} label="Accent" />
                    <ToggleDemo className={colorClasses.info} label="Info" />
                    <ToggleDemo className={colorClasses.success} label="Success" />
                    <ToggleDemo className={colorClasses.warning} label="Warning" />
                    <ToggleDemo className={colorClasses.error} label="Error" />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="flex flex-col gap-3">
                    <ToggleDemo className={sizeClasses.xs} label="Extra small" />
                    <ToggleDemo className={sizeClasses.sm} label="Small" />
                    <ToggleDemo className={sizeClasses.md} label="Medium" />
                    <ToggleDemo className={sizeClasses.lg} label="Large" />
                    <ToggleDemo className={sizeClasses.xl} label="Extra large" />
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks changes.">
                <div className="flex flex-col gap-3">
                    <ToggleDemo className="toggle" label="Disabled off" disabled />
                    <ToggleDemo className="toggle toggle-primary" label="Disabled primary" disabled />
                </div>
            </DemoSection>
        </div>
    )
}
