import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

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
                onChange={(event) => setNames(Array.from(event.target.files ?? []).map((file) => file.name))}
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

export default function FileInputPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">File input</h1>
                <p className="text-base-content/70">
                    A file input lets the user choose one or more files from their device. The browser holds the files, so the
                    page keeps the selected file names in React state and shows them below each input.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/file-input/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI File input documentation
                </a>
            </div>

            <DemoSection title="Default" description="A plain file input. Choose a file to see its name.">
                <FileInputDemo className="file-input" label="Document" />
            </DemoSection>

            <DemoSection title="Multiple" description="The multiple attribute accepts more than one file.">
                <FileInputDemo className="file-input file-input-primary" label="Attachments" multiple />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the button color.">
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
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="flex flex-col gap-4">
                    <FileInputDemo className={sizeClasses.xs} label="Extra small" />
                    <FileInputDemo className={sizeClasses.sm} label="Small" />
                    <FileInputDemo className={sizeClasses.md} label="Medium" />
                    <FileInputDemo className={sizeClasses.lg} label="Large" />
                    <FileInputDemo className={sizeClasses.xl} label="Extra large" />
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks choosing files.">
                <FileInputDemo className="file-input" label="Disabled" disabled />
            </DemoSection>
        </div>
    )
}
