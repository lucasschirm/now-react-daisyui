import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// The daisyUI swap is a hidden checkbox inside a label. Its CSS shows `.swap-on` when the checkbox is checked and
// `.swap-off` when it is not. The checkbox is controlled here, so the text under each swap can show the same state.
function SwapDemo({
    className,
    on,
    off,
    label,
}: {
    className: string
    on: JSX.Element
    off: JSX.Element
    label: string
}): JSX.Element {
    const [checked, setChecked] = useState(false)
    return (
        <div className="flex flex-col items-start gap-2">
            <label className={className}>
                <input
                    type="checkbox"
                    aria-label={label}
                    checked={checked}
                    onChange={(event) => setChecked(event.target.checked)}
                />
                <span className="swap-on">{on}</span>
                <span className="swap-off">{off}</span>
            </label>
            <p className="text-sm text-base-content/70" aria-live="polite">
                {label} is {checked ? 'on' : 'off'}.
            </p>
        </div>
    )
}

// Plain stroke icons, so the page needs no icon font or image.
function MenuIcon(): JSX.Element {
    return (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
    )
}

function CloseIcon(): JSX.Element {
    return (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
    )
}

export default function SwapPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Swap</h1>
                <p className="text-base-content/70">
                    Two elements that toggle: an on state and an off state. Each click flips the checkbox, and the CSS swaps the
                    visible content. The toggle needs React state only to show the current state as text.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/swap/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Swap documentation
                </a>
            </div>

            <DemoSection title="Rotate" description="swap-rotate turns the icon as it swaps.">
                <SwapDemo
                    className="swap swap-rotate text-2xl"
                    label="Menu"
                    on={<CloseIcon />}
                    off={<MenuIcon />}
                />
            </DemoSection>

            <DemoSection title="Text pair" description="A plain swap with text for the on and off content.">
                <SwapDemo className="swap text-2xl font-semibold" label="Light" on={<span>ON</span>} off={<span>OFF</span>} />
            </DemoSection>

            <DemoSection title="Flip" description="swap-flip flips the content around the vertical axis.">
                <SwapDemo
                    className="swap swap-flip text-2xl"
                    label="Flip"
                    on={<CloseIcon />}
                    off={<MenuIcon />}
                />
            </DemoSection>
        </div>
    )
}
