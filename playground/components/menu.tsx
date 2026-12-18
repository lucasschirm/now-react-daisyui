import type { JSX } from 'react'
import DemoLink from '../shell/DemoLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'menu'

// Full class names only. Each size is a separate string, so Tailwind can see every class.
const SIZE_CLASS = {
    xs: 'menu menu-horizontal rounded-box bg-base-200 menu-xs',
    sm: 'menu menu-horizontal rounded-box bg-base-200 menu-sm',
    lg: 'menu menu-horizontal rounded-box bg-base-200 menu-lg',
} as const

// Demo links use DemoLink, which sets only the component parameter and keeps the variation, so a click stays on this
// page and variation.
function VerticalVariation(): JSX.Element {
    return (
        <ul className="menu w-56 rounded-box bg-base-200">
            <li className="menu-title">Components</li>
            <li>
                <DemoLink component={SLUG} className="menu-active">
                    Active item
                </DemoLink>
            </li>
            <li>
                <DemoLink component={SLUG}>Item</DemoLink>
            </li>
            <li>
                <DemoLink component={SLUG} className="menu-disabled">
                    Disabled item
                </DemoLink>
            </li>
            <li>
                <details>
                    <summary>Parent</summary>
                    <ul>
                        <li>
                            <DemoLink component={SLUG}>Submenu item</DemoLink>
                        </li>
                        <li>
                            <DemoLink component={SLUG}>Submenu item</DemoLink>
                        </li>
                    </ul>
                </details>
            </li>
        </ul>
    )
}

function HorizontalVariation(): JSX.Element {
    return (
        <ul className="menu menu-horizontal rounded-box bg-base-200">
            <li>
                <DemoLink component={SLUG} className="menu-active">
                    Home
                </DemoLink>
            </li>
            <li>
                <DemoLink component={SLUG}>Reports</DemoLink>
            </li>
            <li>
                <DemoLink component={SLUG}>Settings</DemoLink>
            </li>
            <li>
                <DemoLink component={SLUG} className="menu-disabled">
                    Disabled
                </DemoLink>
            </li>
        </ul>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            {(Object.keys(SIZE_CLASS) as (keyof typeof SIZE_CLASS)[]).map((size) => (
                <ul key={size} className={SIZE_CLASS[size]}>
                    <li>
                        <DemoLink component={SLUG}>Home</DemoLink>
                    </li>
                    <li>
                        <DemoLink component={SLUG}>{size}</DemoLink>
                    </li>
                </ul>
            ))}
        </div>
    )
}

const menu: PlaygroundComponent = {
    slug: 'menu',
    name: 'Menu',
    category: 'Navigation',
    summary:
        'A menu is a vertical or horizontal list of links and buttons. daisyUI styles it with classes only, so the component is CSS only.',
    docsUrl: 'https://daisyui.com/components/menu/',
    variations: [
        {
            slug: 'vertical',
            name: 'Vertical',
            description: 'The default menu stacks its items.',
            Render: VerticalVariation,
        },
        {
            slug: 'horizontal',
            name: 'Horizontal',
            description: 'menu-horizontal lays the items out in a row.',
            Render: HorizontalVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'Each size changes the padding and the font size of the items.',
            Render: SizesVariation,
        },
    ],
}

export default menu
