import type { JSX, KeyboardEvent } from 'react'
import type { PlaygroundComponent } from '../registry'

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

function ClickToOpenVariation(): JSX.Element {
    return <ClickDropdown className="dropdown" />
}

function PlacementVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-start justify-between gap-4">
            <ClickDropdown className="dropdown dropdown-end" end />
            <ClickDropdown className="dropdown dropdown-top" />
        </div>
    )
}

function HoverVariation(): JSX.Element {
    return <ClickDropdown className="dropdown dropdown-hover" />
}

const dropdown: PlaygroundComponent = {
    slug: 'dropdown',
    name: 'Dropdown',
    category: 'Actions',
    summary:
        'A menu that opens from a trigger. Click to open it. Click outside or press Escape to close it. The placement classes move the menu, and the hover variant opens it on mouse hover.',
    docsUrl: 'https://daisyui.com/components/dropdown/',
    variations: [
        {
            slug: 'click-to-open',
            name: 'Click to open',
            description:
                'Open the menu by clicking the trigger. Click outside the menu, or press Escape, to close it.',
            Render: ClickToOpenVariation,
        },
        {
            slug: 'placement',
            name: 'Placement',
            description: "dropdown-end aligns the menu to the trigger's end. dropdown-top opens it above.",
            Render: PlacementVariation,
        },
        {
            slug: 'hover',
            name: 'Hover',
            description: 'dropdown-hover opens the menu while the pointer is over it, and keyboard focus still works.',
            Render: HoverVariation,
        },
    ],
}

export default dropdown
