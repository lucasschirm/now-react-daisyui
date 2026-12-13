import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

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

export default function TextareaPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Textarea</h1>
                <p className="text-base-content/70">
                    A textarea is a field for several lines of text. Each textarea here is controlled by React state, and its
                    value is shown below it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/textarea/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Textarea documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain textarea.">
                <TextareaDemo className="textarea" label="Message" placeholder="Write a message" />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the border and focus color.">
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
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextareaDemo className={sizeClasses.xs} label="Extra small" placeholder="xs" />
                    <TextareaDemo className={sizeClasses.sm} label="Small" placeholder="sm" />
                    <TextareaDemo className={sizeClasses.md} label="Medium" placeholder="md" />
                    <TextareaDemo className={sizeClasses.lg} label="Large" placeholder="lg" />
                    <TextareaDemo className={sizeClasses.xl} label="Extra large" placeholder="xl" />
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks typing.">
                <TextareaDemo className="textarea" label="Disabled" placeholder="Disabled" disabled />
            </DemoSection>
        </div>
    )
}
