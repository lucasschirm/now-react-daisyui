import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// aura is CSS only. It wraps one element (a card, alert, button, input, select, checkbox, toggle or badge) and draws an
// animated conic-gradient border around it. The border uses currentColor, so the text color of the wrapper sets its color.
// The animation is CSS keyframes. Under prefers-reduced-motion, daisyUI slows it to a quarter of its speed, it does not stop.
const variants = [
    { label: 'Default', className: 'aura text-primary' },
    { label: 'Dual', className: 'aura aura-dual text-secondary' },
    { label: 'Silver', className: 'aura aura-silver text-base-content' },
    { label: 'Gold', className: 'aura aura-gold' },
    { label: 'Rainbow', className: 'aura aura-rainbow' },
    { label: 'Holo', className: 'aura aura-holo' },
    { label: 'Glow', className: 'aura aura-glow text-accent' },
]

const sizes = [
    { label: 'Extra small', className: 'aura aura-xs text-primary' },
    { label: 'Small', className: 'aura aura-sm text-primary' },
    { label: 'Medium', className: 'aura aura-md text-primary' },
    { label: 'Large', className: 'aura aura-lg text-primary' },
    { label: 'Extra large', className: 'aura aura-xl text-primary' },
]

export default function AuraPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Aura</h1>
                <p className="text-base-content/70">
                    An animated glowing border around one element, such as a card, a button or an input. Wrap the element
                    in an aura, and set the text color of the aura to set the border color.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/aura/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Aura
                </a>
            </div>

            <DemoSection title="Variants" description="The style of the border: dual, silver, gold, rainbow, holo and glow.">
                <div className="flex flex-wrap gap-8">
                    {variants.map((variant) => (
                        <div key={variant.label} className="flex flex-col items-start gap-2">
                            <div className={variant.className}>
                                <div className="card bg-base-100 w-48">
                                    <div className="card-body p-4">
                                        <h3 className="card-title text-base">{variant.label}</h3>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="The border width. Extra small has no padding.">
                <div className="flex flex-wrap items-center gap-8">
                    {sizes.map((size) => (
                        <div key={size.label} className="flex flex-col items-center gap-2">
                            <div className={size.className}>
                                <div className="card bg-base-100 w-32">
                                    <div className="card-body p-3">
                                        <span className="text-sm">{size.label}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Around a button" description="Any single element works, not only cards.">
                <div className="flex flex-wrap items-center gap-6">
                    <div className="aura text-primary">
                        <button type="button" className="btn">
                            Continue
                        </button>
                    </div>
                    <div className="aura aura-glow text-secondary">
                        <span className="badge badge-secondary">New</span>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Around an input" description="The input keeps its own focus style inside the border.">
                <div className="aura text-accent">
                    <input type="text" className="input" placeholder="Search" aria-label="Search" />
                </div>
            </DemoSection>
        </div>
    )
}
