import type { JSX } from 'react'
import PlaygroundLink from '../shell/PlaygroundLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'menu'

// Full class names only. Each size is a separate string, so Tailwind can see every class.
const SIZE_CLASS = {
    xs: 'menu menu-horizontal rounded-box bg-base-200 menu-xs',
    sm: 'menu menu-horizontal rounded-box bg-base-200 menu-sm',
    lg: 'menu menu-horizontal rounded-box bg-base-200 menu-lg',
} as const

// Demo links use PlaygroundLink to this page, so a click keeps the playground on ?component=menu.
function VerticalVariation(): JSX.Element {
    return (
        <ul className="menu w-56 rounded-box bg-base-200">
            <li className="menu-title">Components</li>
            <li>
                <PlaygroundLink component={SLUG} className="menu-active">
                    Active item
                </PlaygroundLink>
            </li>
            <li>
                <PlaygroundLink component={SLUG}>Item</PlaygroundLink>
            </li>
            <li>
                <PlaygroundLink component={SLUG} className="menu-disabled">
                    Disabled item
                </PlaygroundLink>
            </li>
            <li>
                <details>
                    <summary>Parent</summary>
                    <ul>
                        <li>
                            <PlaygroundLink component={SLUG}>Submenu item</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Submenu item</PlaygroundLink>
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
                <PlaygroundLink component={SLUG} className="menu-active">
                    Home
                </PlaygroundLink>
            </li>
            <li>
                <PlaygroundLink component={SLUG}>Reports</PlaygroundLink>
            </li>
            <li>
                <PlaygroundLink component={SLUG}>Settings</PlaygroundLink>
            </li>
            <li>
                <PlaygroundLink component={SLUG} className="menu-disabled">
                    Disabled
                </PlaygroundLink>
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
                        <PlaygroundLink component={SLUG}>Home</PlaygroundLink>
                    </li>
                    <li>
                        <PlaygroundLink component={SLUG}>{size}</PlaygroundLink>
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
