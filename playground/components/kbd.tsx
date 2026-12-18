import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// kbd is CSS only. It styles a keyboard key. Combine several keys with plain text or spacing.
const sizes = [
    { label: 'Extra small', key: 'kbd kbd-xs' },
    { label: 'Small', key: 'kbd kbd-sm' },
    { label: 'Medium', key: 'kbd kbd-md' },
    { label: 'Large', key: 'kbd kbd-lg' },
    { label: 'Extra large', key: 'kbd kbd-xl' },
]

function DefaultVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <kbd className="kbd">K</kbd>
            <kbd className="kbd">Enter</kbd>
            <kbd className="kbd">Esc</kbd>
        </div>
    )
}

function ShortcutVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <kbd className="kbd">Ctrl</kbd>
            <span>+</span>
            <kbd className="kbd">Shift</kbd>
            <span>+</span>
            <kbd className="kbd">P</kbd>
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-4">
            {sizes.map((size) => (
                <div key={size.label} className="flex flex-col items-center gap-1">
                    <kbd className={size.key}>A</kbd>
                    <span className="text-xs text-base-content/70">{size.label}</span>
                </div>
            ))}
        </div>
    )
}

function InAButtonVariation(): JSX.Element {
    return (
        <button type="button" className="btn">
            Search
            <kbd className="kbd kbd-sm">Ctrl</kbd>
            <kbd className="kbd kbd-sm">K</kbd>
        </button>
    )
}

const kbd: PlaygroundComponent = {
    slug: 'kbd',
    name: 'Kbd',
    category: 'Data display',
    summary:
        'A keyboard key, shown as a small raised box. Use it to show shortcuts in text or next to a control.',
    docsUrl: 'https://daisyui.com/components/kbd/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A single key.',
            Render: DefaultVariation,
        },
        {
            slug: 'shortcut',
            name: 'Shortcut',
            description: 'Keys in a combination are separate elements, with a plus between them.',
            Render: ShortcutVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'Five sizes, from extra small to extra large.',
            Render: SizesVariation,
        },
        {
            slug: 'in-a-button',
            name: 'In a button',
            description: 'A key inside a button gives the shortcut for that action.',
            Render: InAButtonVariation,
        },
    ],
}

export default kbd
