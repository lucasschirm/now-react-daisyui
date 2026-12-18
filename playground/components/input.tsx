import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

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

function DefaultVariation(): JSX.Element {
    return <InputDemo className="input" label="Name" placeholder="Your name" />
}

function ColorsVariation(): JSX.Element {
    return (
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
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-start gap-4">
            <InputDemo className={sizeClasses.xs} label="Extra small" placeholder="xs" />
            <InputDemo className={sizeClasses.sm} label="Small" placeholder="sm" />
            <InputDemo className={sizeClasses.md} label="Medium" placeholder="md" />
            <InputDemo className={sizeClasses.lg} label="Large" placeholder="lg" />
            <InputDemo className={sizeClasses.xl} label="Extra large" placeholder="xl" />
        </div>
    )
}

function GhostAndDisabledVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-start gap-4">
            <InputDemo className="input input-ghost" label="Ghost" placeholder="Ghost" />
            <InputDemo className="input" label="Disabled" placeholder="Disabled" disabled />
        </div>
    )
}

const input: PlaygroundComponent = {
    slug: 'input',
    name: 'Input',
    category: 'Data input',
    summary:
        'A text input is the basic field for typing a single line of text. Each input here is controlled by React state, and its value is shown below it.',
    docsUrl: 'https://daisyui.com/components/input/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A plain text input.',
            Render: DefaultVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color class sets the border and focus color.',
            Render: ColorsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'xs to xl.',
            Render: SizesVariation,
        },
        {
            slug: 'ghost-and-disabled',
            name: 'Ghost and disabled',
            description: 'input-ghost removes the border. The disabled attribute blocks typing.',
            Render: GhostAndDisabledVariation,
        },
    ],
}

export default input
