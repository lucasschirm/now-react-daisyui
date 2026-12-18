import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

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

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-2">
            {colors.map((item) => (
                <span key={item.label} className={badgeClass(item.color, '', '')}>
                    {item.label}
                </span>
            ))}
        </div>
    )
}

function StylesVariation(): JSX.Element {
    return (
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
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {sizes.map((item) => (
                <span key={item.label} className={badgeClass('badge-primary', '', item.size)}>
                    {item.label}
                </span>
            ))}
        </div>
    )
}

function InContextVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-4">
            <span className="text-base">
                Inbox <span className={badgeClass('badge-primary', '', 'badge-sm')}>12</span>
            </span>
            <button className="btn">
                Notifications
                <span className={badgeClass('badge-secondary', '', '')}>New</span>
            </button>
        </div>
    )
}

const badge: PlaygroundComponent = {
    slug: 'badge',
    name: 'Badge',
    category: 'Data display',
    summary: 'A small label for a status, count or category. Badges are pure CSS: no JavaScript is needed.',
    docsUrl: 'https://daisyui.com/components/badge/',
    variations: [
        {
            slug: 'colors',
            name: 'Colors',
            description: 'Each color is a daisyUI color token, so it follows the theme.',
            Render: ColorsVariation,
        },
        {
            slug: 'styles',
            name: 'Styles',
            description: 'Each style is shown in every color. Outline, dash, soft and ghost change how the color is painted.',
            Render: StylesVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            Render: SizesVariation,
        },
        {
            slug: 'in-context',
            name: 'In context',
            description: 'A badge placed next to text, as in a list item or a button.',
            Render: InContextVariation,
        },
    ],
}

export default badge
