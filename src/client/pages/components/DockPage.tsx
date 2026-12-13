import { useState } from 'react'
import type { JSX, ReactNode } from 'react'
import DemoSection from '../../components/DemoSection'

const DOCS_URL = 'https://daisyui.com/components/dock/'

// Full class names only. A dock is fixed to the bottom of the viewport by default. Here it is placed
// with `absolute` inside a relative demo box, so it stays in its box and does not cover the showcase.
const SIZE_CLASS = {
    xs: 'dock dock-xs absolute',
    sm: 'dock dock-sm absolute',
    lg: 'dock dock-lg absolute',
    xl: 'dock dock-xl absolute',
} as const

// Each item sets the active index. The active item gets dock-active, which daisyUI styles.
const ITEMS: { label: string; icon: ReactNode }[] = [
    { label: 'Home', icon: <Icon d="M3 11l9-8 9 8M5 10v10h14V10" /> },
    { label: 'Search', icon: <Icon d="M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.35-4.35" /> },
    { label: 'Inbox', icon: <Icon d="M4 13l2-8h12l2 8v6H4v-6zM4 13h4l1 2h6l1-2h4" /> },
    { label: 'Profile', icon: <Icon d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0" /> },
]

function Icon({ d }: { d: string }): JSX.Element {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={d} />
        </svg>
    )
}

// The demo box is relative and has a fixed height, so the absolute dock stays inside it.
function DockDemo({ className }: { className: string }): JSX.Element {
    const [active, setActive] = useState(0)

    return (
        <div className="flex flex-col gap-3">
            <div className="relative h-40 overflow-hidden rounded-box bg-base-200">
                <div className={className}>
                    {ITEMS.map((item, index) => {
                        const isActive = index === active
                        return (
                            <button
                                key={item.label}
                                type="button"
                                className={isActive ? 'dock-active' : undefined}
                                aria-current={isActive ? 'true' : undefined}
                                onClick={() => setActive(index)}
                            >
                                {item.icon}
                                <span className="dock-label">{item.label}</span>
                            </button>
                        )
                    })}
                </div>
            </div>
            <p className="text-base-content/70">Active item: {ITEMS[active].label}</p>
        </div>
    )
}

export default function DockPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Dock</h1>
                <p className="text-base-content/70">
                    A dock is a bar of icon buttons. daisyUI fixes it to the bottom of the viewport. Here it is placed
                    inside a demo box with the absolute utility, so it stays in the box. Clicking an item moves the
                    active marker. The component needs JavaScript for the active state.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI dock documentation
                </a>
            </header>

            <DemoSection title="Basic" description="Click an item to make it the active one.">
                <DockDemo className={SIZE_CLASS.sm} />
            </DemoSection>

            <DemoSection title="Sizes" description="The dock sizes are xs, sm, lg and xl.">
                <div className="flex flex-col gap-6">
                    <DockDemo className={SIZE_CLASS.xs} />
                    <DockDemo className={SIZE_CLASS.lg} />
                    <DockDemo className={SIZE_CLASS.xl} />
                </div>
            </DemoSection>
        </div>
    )
}
