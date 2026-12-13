import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A group of radio buttons that share one name. The chosen value is kept in React state and shown below the group.
function RadioGroupDemo({
    name,
    className,
    options,
    disabled = false,
}: {
    name: string
    className: string
    options: string[]
    disabled?: boolean
}): JSX.Element {
    const [value, setValue] = useState(options[0])
    return (
        <div className="flex flex-col gap-3">
            {options.map((option) => (
                <label key={option} className="flex items-center gap-3">
                    <input
                        type="radio"
                        name={name}
                        className={className}
                        value={option}
                        checked={value === option}
                        disabled={disabled}
                        onChange={() => setValue(option)}
                    />
                    <span>{option}</span>
                </label>
            ))}
            <p className="text-sm text-base-content/70">Value: {value}</p>
        </div>
    )
}

const colorClasses = {
    neutral: 'radio radio-neutral',
    primary: 'radio radio-primary',
    secondary: 'radio radio-secondary',
    accent: 'radio radio-accent',
    info: 'radio radio-info',
    success: 'radio radio-success',
    warning: 'radio radio-warning',
    error: 'radio radio-error',
}

const sizeClasses = {
    xs: 'radio radio-xs',
    sm: 'radio radio-sm',
    md: 'radio radio-md',
    lg: 'radio radio-lg',
    xl: 'radio radio-xl',
}

const plans = ['Free', 'Pro', 'Team']

export default function RadioPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Radio</h1>
                <p className="text-base-content/70">
                    Radio buttons pick one option from a group. Radios that share a name form one group. Each group here is
                    controlled by React state, and its value is shown under it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/radio/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Radio documentation
                </a>
            </div>

            <DemoSection title="Default" description="A group of radios that share one name.">
                <RadioGroupDemo name="radio-default" className="radio" options={plans} />
            </DemoSection>

            <DemoSection title="Colors" description="Each color class sets the selected color.">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                    <RadioGroupDemo name="radio-neutral" className={colorClasses.neutral} options={['Neutral A', 'Neutral B']} />
                    <RadioGroupDemo name="radio-primary" className={colorClasses.primary} options={['Primary A', 'Primary B']} />
                    <RadioGroupDemo name="radio-secondary" className={colorClasses.secondary} options={['Secondary A', 'Secondary B']} />
                    <RadioGroupDemo name="radio-accent" className={colorClasses.accent} options={['Accent A', 'Accent B']} />
                    <RadioGroupDemo name="radio-info" className={colorClasses.info} options={['Info A', 'Info B']} />
                    <RadioGroupDemo name="radio-success" className={colorClasses.success} options={['Success A', 'Success B']} />
                    <RadioGroupDemo name="radio-warning" className={colorClasses.warning} options={['Warning A', 'Warning B']} />
                    <RadioGroupDemo name="radio-error" className={colorClasses.error} options={['Error A', 'Error B']} />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl.">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-5">
                    <RadioGroupDemo name="radio-xs" className={sizeClasses.xs} options={['XS']} />
                    <RadioGroupDemo name="radio-sm" className={sizeClasses.sm} options={['SM']} />
                    <RadioGroupDemo name="radio-md" className={sizeClasses.md} options={['MD']} />
                    <RadioGroupDemo name="radio-lg" className={sizeClasses.lg} options={['LG']} />
                    <RadioGroupDemo name="radio-xl" className={sizeClasses.xl} options={['XL']} />
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="The disabled attribute blocks changes.">
                <RadioGroupDemo name="radio-disabled" className="radio radio-primary" options={['Locked option']} disabled />
            </DemoSection>
        </div>
    )
}
