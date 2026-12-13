import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Full class strings, so Tailwind's scanner sees every class (no template-built names).
const colors = [
    { label: 'Neutral', color: 'badge-neutral' },
    { label: 'Primary', color: 'badge-primary' },
    { label: 'Secondary', color: 'badge-secondary' },
    { label: 'Accent', color: 'badge-accent' },
    { label: 'Info', color: 'badge-info' },
    { label: 'Success', color: 'badge-success' },
    { label: 'Warning', color: 'badge-warning' },
    { label: 'Error', color: 'badge-error' },
]

const styles = [
    { label: 'Solid', style: '' },
    { label: 'Outline', style: 'badge-outline' },
    { label: 'Dash', style: 'badge-dash' },
    { label: 'Soft', style: 'badge-soft' },
    { label: 'Ghost', style: 'badge-ghost' },
]

const sizes = [
    { label: 'Extra small', size: 'badge-xs' },
    { label: 'Small', size: 'badge-sm' },
    { label: 'Medium (default)', size: '' },
    { label: 'Large', size: 'badge-lg' },
    { label: 'Extra large', size: 'badge-xl' },
]

// The class string for a badge is built from full literal pieces, never from a template.
// The composed string is a single class list, so each badge uses exactly the classes listed above.
function badgeClass(color: string, style: string, size: string): string {
    return ['badge', color, style, size].filter(Boolean).join(' ')
}

export default function BadgePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Badge</h1>
                <p className="text-base-content/70">
                    A small label for a status, count or category. Badges are pure CSS: no JavaScript is needed.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/badge/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI badge documentation
                </a>
            </div>

            <DemoSection title="Colors" description="Each color is a daisyUI color token, so it follows the theme.">
                <div className="flex flex-wrap gap-2">
                    {colors.map((item) => (
                        <span key={item.label} className={badgeClass(item.color, '', '')}>
                            {item.label}
                        </span>
                    ))}
                </div>
            </DemoSection>

            <DemoSection
                title="Styles"
                description="Each style is shown in every color. Outline, dash, soft and ghost change how the color is painted."
            >
                <div className="grid gap-3 overflow-x-auto">
                    {styles.map((item) => (
                        <div key={item.label} className="flex flex-wrap items-center gap-2">
                            <span className="w-20 shrink-0 text-sm text-base-content/70">{item.label}</span>
                            {colors.map((color) => (
                                <span key={color.label} className={badgeClass(color.color, item.style, '')}>
                                    {color.label}
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Sizes">
                <div className="flex flex-wrap items-center gap-2">
                    {sizes.map((item) => (
                        <span key={item.label} className={badgeClass('badge-primary', '', item.size)}>
                            {item.label}
                        </span>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="In context" description="A badge placed next to text, as in a list item or a button.">
                <div className="flex flex-wrap items-center gap-4">
                    <span className="text-base">
                        Inbox <span className={badgeClass('badge-primary', '', 'badge-sm')}>12</span>
                    </span>
                    <button className="btn">
                        Notifications
                        <span className={badgeClass('badge-secondary', '', '')}>New</span>
                    </button>
                </div>
            </DemoSection>
        </div>
    )
}
