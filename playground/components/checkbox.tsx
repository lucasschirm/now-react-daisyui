import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// Each checkbox keeps its own state, so the value can be shown next to it.
function CheckboxDemo({ className, label, disabled = false }: { className: string; label: string; disabled?: boolean }): JSX.Element {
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
            <span className="text-sm text-base-content/70">Value: {checked ? 'checked' : 'unchecked'}</span>
        </label>
    )
}

const colorClasses = {
    neutral: 'checkbox checkbox-neutral',
    primary: 'checkbox checkbox-primary',
    secondary: 'checkbox checkbox-secondary',
    accent: 'checkbox checkbox-accent',
    info: 'checkbox checkbox-info',
    success: 'checkbox checkbox-success',
    warning: 'checkbox checkbox-warning',
    error: 'checkbox checkbox-error',
}

const sizeClasses = {
    xs: 'checkbox checkbox-xs',
    sm: 'checkbox checkbox-sm',
    md: 'checkbox checkbox-md',
    lg: 'checkbox checkbox-lg',
    xl: 'checkbox checkbox-xl',
}

// A group of checkboxes whose selection is listed below them.
function ChecklistDemo(): JSX.Element {
    const options = ['Email', 'SMS', 'Push']
    const [selected, setSelected] = useState<string[]>(['Email'])

    function toggle(option: string, checked: boolean): void {
        setSelected((current) => (checked ? [...current, option] : current.filter((item) => item !== option)))
    }

    return (
        <div className="flex flex-col gap-3">
            {options.map((option) => (
                <label key={option} className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        className="checkbox checkbox-primary"
                        checked={selected.includes(option)}
                        onChange={(event) => toggle(option, event.target.checked)}
                    />
                    <span>{option}</span>
                </label>
            ))}
            <p className="text-sm text-base-content/70">
                Selected: {selected.length > 0 ? selected.join(', ') : 'none'}
            </p>
        </div>
    )
}

function DefaultVariation(): JSX.Element {
    return <CheckboxDemo className="checkbox" label="Accept terms" />
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <CheckboxDemo className={colorClasses.neutral} label="Neutral" />
            <CheckboxDemo className={colorClasses.primary} label="Primary" />
            <CheckboxDemo className={colorClasses.secondary} label="Secondary" />
            <CheckboxDemo className={colorClasses.accent} label="Accent" />
            <CheckboxDemo className={colorClasses.info} label="Info" />
            <CheckboxDemo className={colorClasses.success} label="Success" />
            <CheckboxDemo className={colorClasses.warning} label="Warning" />
            <CheckboxDemo className={colorClasses.error} label="Error" />
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <CheckboxDemo className={sizeClasses.xs} label="Extra small" />
            <CheckboxDemo className={sizeClasses.sm} label="Small" />
            <CheckboxDemo className={sizeClasses.md} label="Medium" />
            <CheckboxDemo className={sizeClasses.lg} label="Large" />
            <CheckboxDemo className={sizeClasses.xl} label="Extra large" />
        </div>
    )
}

function DisabledVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            <CheckboxDemo className="checkbox" label="Disabled" disabled />
            <CheckboxDemo className="checkbox checkbox-primary" label="Disabled primary" disabled />
        </div>
    )
}

function ChecklistVariation(): JSX.Element {
    return <ChecklistDemo />
}

const checkbox: PlaygroundComponent = {
    slug: 'checkbox',
    name: 'Checkbox',
    category: 'Data input',
    summary:
        'A checkbox lets the user pick one or more options. Each checkbox here is controlled by React state, and its value is shown next to it.',
    docsUrl: 'https://daisyui.com/components/checkbox/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A plain checkbox with a label.',
            Render: DefaultVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color class sets the checked color.',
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
        {
            slug: 'checklist',
            name: 'Checklist',
            description: 'Several checkboxes share one list of selected values.',
            Render: ChecklistVariation,
        },
    ],
}

export default checkbox
