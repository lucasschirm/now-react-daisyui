import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A textarea whose text is kept in React state. The value and its length are shown below it.
function TextareaDemo({ className, label, placeholder, disabled = false }: { className: string; label: string; placeholder: string; disabled?: boolean }): JSX.Element {
    const [value, setValue] = useState('')
    return (
        <div className="flex flex-col items-start gap-2">
            <textarea
                className={className}
                aria-label={label}
                placeholder={placeholder}
                value={value}
                disabled={disabled}
                onChange={(event) => setValue(event.target.value)}
            />
            <p className="text-sm text-base-content/70">
                Value: {value === '' ? '(empty)' : value.length + ' characters'}
            </p>
        </div>
    )
}

const colorClasses = {
    neutral: 'textarea textarea-neutral',
    primary: 'textarea textarea-primary',
    secondary: 'textarea textarea-secondary',
    accent: 'textarea textarea-accent',
    info: 'textarea textarea-info',
    success: 'textarea textarea-success',
    warning: 'textarea textarea-warning',
    error: 'textarea textarea-error',
}

const sizeClasses = {
    xs: 'textarea textarea-xs',
    sm: 'textarea textarea-sm',
    md: 'textarea textarea-md',
    lg: 'textarea textarea-lg',
    xl: 'textarea textarea-xl',
}

function DefaultVariation(): JSX.Element {
    return <TextareaDemo className="textarea" label="Message" placeholder="Write a message" />
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextareaDemo className={colorClasses.neutral} label="Neutral" placeholder="Neutral" />
            <TextareaDemo className={colorClasses.primary} label="Primary" placeholder="Primary" />
            <TextareaDemo className={colorClasses.secondary} label="Secondary" placeholder="Secondary" />
            <TextareaDemo className={colorClasses.accent} label="Accent" placeholder="Accent" />
            <TextareaDemo className={colorClasses.info} label="Info" placeholder="Info" />
            <TextareaDemo className={colorClasses.success} label="Success" placeholder="Success" />
            <TextareaDemo className={colorClasses.warning} label="Warning" placeholder="Warning" />
            <TextareaDemo className={colorClasses.error} label="Error" placeholder="Error" />
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextareaDemo className={sizeClasses.xs} label="Extra small" placeholder="xs" />
            <TextareaDemo className={sizeClasses.sm} label="Small" placeholder="sm" />
            <TextareaDemo className={sizeClasses.md} label="Medium" placeholder="md" />
            <TextareaDemo className={sizeClasses.lg} label="Large" placeholder="lg" />
            <TextareaDemo className={sizeClasses.xl} label="Extra large" placeholder="xl" />
        </div>
    )
}

function DisabledVariation(): JSX.Element {
    return <TextareaDemo className="textarea" label="Disabled" placeholder="Disabled" disabled />
}

const textarea: PlaygroundComponent = {
    slug: 'textarea',
    name: 'Textarea',
    category: 'Data input',
    summary:
        'A textarea is a field for several lines of text. Each textarea here is controlled by React state, and its value is shown below it.',
    docsUrl: 'https://daisyui.com/components/textarea/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A plain textarea.',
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
            slug: 'disabled',
            name: 'Disabled',
            description: 'The disabled attribute blocks typing.',
            Render: DisabledVariation,
        },
    ],
}

export default textarea
