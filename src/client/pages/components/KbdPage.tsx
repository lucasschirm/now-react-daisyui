import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// kbd is CSS only. It styles a keyboard key. Combine several keys with plain text or spacing.
const sizes = [
    { label: 'Extra small', key: 'kbd kbd-xs' },
    { label: 'Small', key: 'kbd kbd-sm' },
    { label: 'Medium', key: 'kbd kbd-md' },
    { label: 'Large', key: 'kbd kbd-lg' },
    { label: 'Extra large', key: 'kbd kbd-xl' },
]

export default function KbdPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Kbd</h1>
                <p className="text-base-content/70">
                    A keyboard key, shown as a small raised box. Use it to show shortcuts in text or next to a control.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/kbd/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Kbd
                </a>
            </div>

            <DemoSection title="Default" description="A single key.">
                <div className="flex flex-wrap items-center gap-2">
                    <kbd className="kbd">K</kbd>
                    <kbd className="kbd">Enter</kbd>
                    <kbd className="kbd">Esc</kbd>
                </div>
            </DemoSection>

            <DemoSection title="Shortcut" description="Keys in a combination are separate elements, with a plus between them.">
                <div className="flex flex-wrap items-center gap-2">
                    <kbd className="kbd">Ctrl</kbd>
                    <span>+</span>
                    <kbd className="kbd">Shift</kbd>
                    <span>+</span>
                    <kbd className="kbd">P</kbd>
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="Five sizes, from extra small to extra large.">
                <div className="flex flex-wrap items-center gap-4">
                    {sizes.map((size) => (
                        <div key={size.label} className="flex flex-col items-center gap-1">
                            <kbd className={size.key}>A</kbd>
                            <span className="text-xs text-base-content/70">{size.label}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="In a button" description="A key inside a button gives the shortcut for that action.">
                <button type="button" className="btn">
                    Search
                    <kbd className="kbd kbd-sm">Ctrl</kbd>
                    <kbd className="kbd kbd-sm">K</kbd>
                </button>
            </DemoSection>
        </div>
    )
}
