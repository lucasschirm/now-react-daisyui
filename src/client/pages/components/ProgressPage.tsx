import { useState } from 'react'
import type { ChangeEvent, JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Full class strings only. The colour is set on the progress element, so the lookup is by label.
const COLORS = [
    { label: 'Primary', className: 'progress progress-primary w-full' },
    { label: 'Secondary', className: 'progress progress-secondary w-full' },
    { label: 'Accent', className: 'progress progress-accent w-full' },
    { label: 'Info', className: 'progress progress-info w-full' },
    { label: 'Success', className: 'progress progress-success w-full' },
    { label: 'Warning', className: 'progress progress-warning w-full' },
    { label: 'Error', className: 'progress progress-error w-full' },
]

// The bar follows the slider. daisyUI's progress is a native <progress>, so value and max are plain attributes.
export default function ProgressPage(): JSX.Element {
    const [value, setValue] = useState(40)

    function onChange(event: ChangeEvent<HTMLInputElement>) {
        setValue(Number(event.target.value))
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Progress</h1>
                <p className="text-base-content/70">
                    A bar that shows how far a task has got. The value is a plain attribute, so the page needs JavaScript only
                    to move the bar from the slider.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/progress/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Progress documentation
                </a>
            </div>

            <DemoSection title="Interactive" description="Move the slider. The bar follows it.">
                <div className="flex flex-col gap-4">
                    <progress className="progress progress-primary w-full" value={value} max={100} aria-label="Progress" />
                    <div className="flex items-center gap-4">
                        <input
                            type="range"
                            className="range range-primary"
                            min={0}
                            max={100}
                            value={value}
                            onChange={onChange}
                            aria-label="Progress value"
                        />
                        <span className="w-12 text-right font-mono">{value}%</span>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The same bar in each colour, at a fixed value.">
                <div className="flex flex-col gap-3">
                    {COLORS.map((color) => (
                        <div key={color.label} className="flex items-center gap-3">
                            <span className="w-24 text-sm text-base-content/70">{color.label}</span>
                            <progress className={color.className} value={60} max={100} aria-label={`${color.label} progress`} />
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Indeterminate" description="Leave out the value and the bar animates, for work with no known end.">
                <progress className="progress progress-secondary w-full" aria-label="Loading progress" />
            </DemoSection>

            <DemoSection title="Sizes" description="The bar height is a Tailwind height utility.">
                <div className="flex flex-col gap-3">
                    <progress className="progress progress-accent h-1 w-full" value={70} max={100} aria-label="Thin progress" />
                    <progress className="progress progress-accent h-2 w-full" value={70} max={100} aria-label="Default progress" />
                    <progress className="progress progress-accent h-4 w-full" value={70} max={100} aria-label="Thick progress" />
                </div>
            </DemoSection>
        </div>
    )
}
