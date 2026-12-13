import { useState } from 'react'
import type { FocusEvent, JSX, MouseEvent } from 'react'
import DemoSection from '../../components/DemoSection'

// The daisyUI FAB (floating action button) is a speed dial: its options show while focus is inside the .fab element
// (CSS :focus-within). The React `open` state follows the same focus, so the text below always matches what is shown.
// Focus the main button (click or Tab) to open; click the X button, or click or Tab outside, to close.
// The state comes from focus rather than from onClick: a mousedown focuses the button, which changes the layout, so
// the mouseup no longer lands on it and a click handler would not run.
function SpeedDial(): JSX.Element {
    const [open, setOpen] = useState(false)

    function onBlur(event: FocusEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
    }

    // Blurring the close button drops focus from the FAB, which fires onBlur and collapses it.
    function onCloseClick(event: MouseEvent<HTMLButtonElement>) {
        event.currentTarget.blur()
    }

    return (
        <div className="flex flex-col items-start gap-2">
            <div className="fab static" onFocus={() => setOpen(true)} onBlur={onBlur}>
                <div
                    tabIndex={0}
                    role="button"
                    aria-expanded={open}
                    aria-label="Quick actions"
                    className="btn btn-lg btn-circle btn-primary"
                >
                    +
                </div>
                <button type="button" className="btn btn-lg">
                    Edit
                </button>
                <button type="button" className="btn btn-lg">
                    Share
                </button>
                <button type="button" className="btn btn-lg">
                    Save
                </button>
                <button type="button" className="btn btn-lg btn-circle fab-close" aria-label="Close" onClick={onCloseClick}>
                    X
                </button>
            </div>
            <p className="text-sm text-base-content/70" aria-live="polite">
                Speed dial is {open ? 'open' : 'closed'}.
            </p>
        </div>
    )
}

export default function FabPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">FAB / Speed Dial</h1>
                <p className="text-base-content/70">
                    A floating action button. With several options it becomes a speed dial that expands above the main button.
                    With one action it is a single button. The page sets the FAB to static flow, so it sits in the demo card
                    instead of the viewport corner.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/fab/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI FAB documentation
                </a>
            </div>

            <DemoSection title="Speed dial" description="Focus the + button (click or Tab) to expand the options. Click X, or click outside, to collapse them.">
                <SpeedDial />
            </DemoSection>

            <DemoSection title="Single action" description="One action with no expansion: a plain button in the fab class.">
                <div className="fab static">
                    <button type="button" className="btn btn-lg btn-secondary">
                        Add
                    </button>
                </div>
            </DemoSection>
        </div>
    )
}
