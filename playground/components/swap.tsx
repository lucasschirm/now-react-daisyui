import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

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

function RotateVariation(): JSX.Element {
    return <SwapDemo className="swap swap-rotate text-2xl" label="Menu" on={<CloseIcon />} off={<MenuIcon />} />
}

function TextPairVariation(): JSX.Element {
    return <SwapDemo className="swap text-2xl font-semibold" label="Light" on={<span>ON</span>} off={<span>OFF</span>} />
}

function FlipVariation(): JSX.Element {
    return <SwapDemo className="swap swap-flip text-2xl" label="Flip" on={<CloseIcon />} off={<MenuIcon />} />
}

const swap: PlaygroundComponent = {
    slug: 'swap',
    name: 'Swap',
    category: 'Actions',
    summary:
        'Two elements that toggle: an on state and an off state. Each click flips the checkbox, and the CSS swaps the visible content. The toggle needs React state only to show the current state as text.',
    docsUrl: 'https://daisyui.com/components/swap/',
    variations: [
        {
            slug: 'rotate',
            name: 'Rotate',
            description: 'swap-rotate turns the icon as it swaps.',
            Render: RotateVariation,
        },
        {
            slug: 'text-pair',
            name: 'Text pair',
            description: 'A plain swap with text for the on and off content.',
            Render: TextPairVariation,
        },
        {
            slug: 'flip',
            name: 'Flip',
            description: 'swap-flip flips the content around the vertical axis.',
            Render: FlipVariation,
        },
    ],
}

export default swap
