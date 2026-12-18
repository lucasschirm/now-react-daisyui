import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A file input. The browser owns the selected files, so the page keeps only their names in React state and shows them.
function FileInputDemo({ className, label, multiple = false, disabled = false }: { className: string; label: string; multiple?: boolean; disabled?: boolean }): JSX.Element {
    const [names, setNames] = useState<string[]>([])
    return (
        <div className="flex flex-col items-start gap-2">
            <input
                type="file"
                className={className}
                aria-label={label}
                multiple={multiple}
                disabled={disabled}
                onChange={(event) => setNames([...(event.target.files ?? [])].map((file) => file.name))}
            />
            <p className="text-sm text-base-content/70">
                Value: {names.length > 0 ? names.join(', ') : 'no file selected'}
            </p>
        </div>
    )
}

const colorClasses = {
    neutral: 'file-input file-input-neutral',
    primary: 'file-input file-input-primary',
    secondary: 'file-input file-input-secondary',
    accent: 'file-input file-input-accent',
    info: 'file-input file-input-info',
    success: 'file-input file-input-success',
    warning: 'file-input file-input-warning',
    error: 'file-input file-input-error',
}

const sizeClasses = {
    xs: 'file-input file-input-xs',
    sm: 'file-input file-input-sm',
    md: 'file-input file-input-md',
    lg: 'file-input file-input-lg',
    xl: 'file-input file-input-xl',
}

function DefaultVariation(): JSX.Element {
    return <FileInputDemo className="file-input" label="Document" />
}

function MultipleVariation(): JSX.Element {
    return <FileInputDemo className="file-input file-input-primary" label="Attachments" multiple />
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            <FileInputDemo className={colorClasses.neutral} label="Neutral" />
            <FileInputDemo className={colorClasses.primary} label="Primary" />
            <FileInputDemo className={colorClasses.secondary} label="Secondary" />
            <FileInputDemo className={colorClasses.accent} label="Accent" />
            <FileInputDemo className={colorClasses.info} label="Info" />
            <FileInputDemo className={colorClasses.success} label="Success" />
            <FileInputDemo className={colorClasses.warning} label="Warning" />
            <FileInputDemo className={colorClasses.error} label="Error" />
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            <FileInputDemo className={sizeClasses.xs} label="Extra small" />
            <FileInputDemo className={sizeClasses.sm} label="Small" />
            <FileInputDemo className={sizeClasses.md} label="Medium" />
            <FileInputDemo className={sizeClasses.lg} label="Large" />
            <FileInputDemo className={sizeClasses.xl} label="Extra large" />
        </div>
    )
}

function DisabledVariation(): JSX.Element {
    return <FileInputDemo className="file-input" label="Disabled" disabled />
}

const fileInput: PlaygroundComponent = {
    slug: 'file-input',
    name: 'File input',
    category: 'Data input',
    summary:
        'A file input lets the user choose one or more files from their device. The browser holds the files, so the page keeps the selected file names in React state and shows them below each input.',
    docsUrl: 'https://daisyui.com/components/file-input/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A plain file input. Choose a file to see its name.',
            Render: DefaultVariation,
        },
        {
            slug: 'multiple',
            name: 'Multiple',
            description: 'The multiple attribute accepts more than one file.',
            Render: MultipleVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color class sets the button color.',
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
            description: 'The disabled attribute blocks choosing files.',
            Render: DisabledVariation,
        },
    ],
}

export default fileInput
