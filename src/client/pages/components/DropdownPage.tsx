import type { JSX, KeyboardEvent } from 'react'
import DemoSection from '../../components/DemoSection'

// daisyUI opens a dropdown while focus is inside it (the CSS uses :focus-within). So a click on the trigger opens it,
// and a click outside moves focus away and closes it, with no JavaScript. daisyUI does not close on Escape, so this
// wrapper blurs the focused element when Escape is pressed inside the dropdown.
function ClickDropdown({ className, end = false }: { className: string; end?: boolean }): JSX.Element {
    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key !== 'Escape') return
        const active = document.activeElement
        if (active instanceof HTMLElement && event.currentTarget.contains(active)) active.blur()
    }

    return (
        <div className={className} onKeyDown={onKeyDown}>
            <div tabIndex={0} role="button" className="btn m-1">
                {end ? 'Open (end-aligned)' : 'Open'}
            </div>
            <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow-sm">
                <li>
                    <button type="button">Item 1</button>
                </li>
                <li>
                    <button type="button">Item 2</button>
                </li>
                <li>
                    <button type="button">Item 3</button>
                </li>
            </ul>
        </div>
    )
}

export default function DropdownPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Dropdown</h1>
                <p className="text-base-content/70">
                    A menu that opens from a trigger. Click to open it. Click outside or press Escape to close it. The placement
                    classes move the menu, and the hover variant opens it on mouse hover.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/dropdown/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Dropdown documentation
                </a>
            </div>

            <DemoSection
                title="Click to open"
                description="Open the menu by clicking the trigger. Click outside the menu, or press Escape, to close it."
            >
                <ClickDropdown className="dropdown" />
            </DemoSection>

            <DemoSection title="Placement" description="dropdown-end aligns the menu to the trigger's end. dropdown-top opens it above.">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <ClickDropdown className="dropdown dropdown-end" end />
                    <ClickDropdown className="dropdown dropdown-top" />
                </div>
            </DemoSection>

            <DemoSection title="Hover" description="dropdown-hover opens the menu while the pointer is over it, and keyboard focus still works.">
                <ClickDropdown className="dropdown dropdown-hover" />
            </DemoSection>
        </div>
    )
}
