import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Full class strings only. The sizes and styles are looked up here, so Tailwind sees every class.
const STYLES = [
    { label: 'Spinner', className: 'loading loading-spinner' },
    { label: 'Dots', className: 'loading loading-dots' },
    { label: 'Ball', className: 'loading loading-ball' },
    { label: 'Bars', className: 'loading loading-bars' },
    { label: 'Infinity', className: 'loading loading-infinity' },
]

const SIZES = [
    { label: 'xs', className: 'loading loading-spinner loading-xs' },
    { label: 'sm', className: 'loading loading-spinner loading-sm' },
    { label: 'md', className: 'loading loading-spinner loading-md' },
    { label: 'lg', className: 'loading loading-spinner loading-lg' },
    { label: 'xl', className: 'loading loading-spinner loading-xl' },
]

const COLORS = [
    { label: 'Primary', className: 'loading loading-spinner text-primary' },
    { label: 'Secondary', className: 'loading loading-spinner text-secondary' },
    { label: 'Accent', className: 'loading loading-spinner text-accent' },
    { label: 'Success', className: 'loading loading-spinner text-success' },
    { label: 'Error', className: 'loading loading-spinner text-error' },
]

export default function LoadingPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Loading</h1>
                <p className="text-base-content/70">
                    An animated indicator that work is in progress. It is pure CSS: the animation is built into the class, so
                    the page needs no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/loading/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Loading documentation
                </a>
            </div>

            <DemoSection title="Styles" description="Spinner, dots, ball, bars and infinity.">
                <div className="flex flex-wrap items-center gap-6">
                    {STYLES.map((style) => (
                        <div key={style.label} className="flex flex-col items-center gap-2">
                            <span className={style.className} role="status" aria-label={`${style.label} loading`} />
                            <span className="text-sm text-base-content/70">{style.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="The same spinner at five sizes.">
                <div className="flex flex-wrap items-end gap-6">
                    {SIZES.map((size) => (
                        <div key={size.label} className="flex flex-col items-center gap-2">
                            <span className={size.className} role="status" aria-label={`${size.label} spinner`} />
                            <span className="text-sm text-base-content/70">{size.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The colour comes from the text colour, so use a text-* utility.">
                <div className="flex flex-wrap items-center gap-6">
                    {COLORS.map((color) => (
                        <div key={color.label} className="flex flex-col items-center gap-2">
                            <span className={color.className} role="status" aria-label={`${color.label} spinner`} />
                            <span className="text-sm text-base-content/70">{color.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>
        </div>
    )
}
