import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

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

function DefaultVariation(): JSX.Element {
    return <ToggleDemo className="toggle" label="Notifications" />
}

function ColorsVariation(): JSX.Element {
    return (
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
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <ToggleDemo className={sizeClasses.xs} label="Extra small" />
            <ToggleDemo className={sizeClasses.sm} label="Small" />
            <ToggleDemo className={sizeClasses.md} label="Medium" />
            <ToggleDemo className={sizeClasses.lg} label="Large" />
            <ToggleDemo className={sizeClasses.xl} label="Extra large" />
        </div>
    )
}

function DisabledVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <ToggleDemo className="toggle" label="Disabled off" disabled />
            <ToggleDemo className="toggle toggle-primary" label="Disabled primary" disabled />
        </div>
    )
}

const toggle: PlaygroundComponent = {
    slug: 'toggle',
    name: 'Toggle',
    category: 'Data input',
    summary:
        'A toggle is a switch for an on or off setting. It uses a checkbox underneath, so the value is the checked state. Each toggle here is controlled by React state.',
    docsUrl: 'https://daisyui.com/components/toggle/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A plain toggle with a label.',
            Render: DefaultVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color class sets the on color.',
            Render: ColorsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'xs to xl.',
            Render: SizesVariation,
        },
        {
            slug: 'disabled',
            name: 'Disabled',
            description: 'The disabled attribute blocks changes.',
            Render: DisabledVariation,
        },
    ],
}

export default toggle
