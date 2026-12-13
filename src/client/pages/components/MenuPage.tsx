import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import RouteLink from '../../components/RouteLink'

const SLUG = 'menu'
const DOCS_URL = 'https://daisyui.com/components/menu/'

// Full class names only. Each size is a separate string, so Tailwind can see every class.
const SIZE_CLASS = {
    xs: 'menu menu-horizontal rounded-box bg-base-200 menu-xs',
    sm: 'menu menu-horizontal rounded-box bg-base-200 menu-sm',
    lg: 'menu menu-horizontal rounded-box bg-base-200 menu-lg',
} as const

// Demo links use RouteLink to this page, so a click keeps the showcase on ?component=menu.
export default function MenuPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Menu</h1>
                <p className="text-base-content/70">
                    A menu is a vertical or horizontal list of links and buttons. daisyUI styles it with classes only, so
                    the component is CSS only.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI menu documentation
                </a>
            </header>

            <DemoSection title="Vertical" description="The default menu stacks its items.">
                <ul className="menu w-56 rounded-box bg-base-200">
                    <li className="menu-title">Components</li>
                    <li>
                        <RouteLink component={SLUG} className="menu-active">
                            Active item
                        </RouteLink>
                    </li>
                    <li>
                        <RouteLink component={SLUG}>Item</RouteLink>
                    </li>
                    <li>
                        <RouteLink component={SLUG} className="menu-disabled">
                            Disabled item
                        </RouteLink>
                    </li>
                    <li>
                        <details>
                            <summary>Parent</summary>
                            <ul>
                                <li>
                                    <RouteLink component={SLUG}>Submenu item</RouteLink>
                                </li>
                                <li>
                                    <RouteLink component={SLUG}>Submenu item</RouteLink>
                                </li>
                            </ul>
                        </details>
                    </li>
                </ul>
            </DemoSection>

            <DemoSection title="Horizontal" description="menu-horizontal lays the items out in a row.">
                <ul className="menu menu-horizontal rounded-box bg-base-200">
                    <li>
                        <RouteLink component={SLUG} className="menu-active">
                            Home
                        </RouteLink>
                    </li>
                    <li>
                        <RouteLink component={SLUG}>Reports</RouteLink>
                    </li>
                    <li>
                        <RouteLink component={SLUG}>Settings</RouteLink>
                    </li>
                    <li>
                        <RouteLink component={SLUG} className="menu-disabled">
                            Disabled
                        </RouteLink>
                    </li>
                </ul>
            </DemoSection>

            <DemoSection title="Sizes" description="Each size changes the padding and the font size of the items.">
                <div className="flex flex-col gap-4">
                    {(Object.keys(SIZE_CLASS) as (keyof typeof SIZE_CLASS)[]).map((size) => (
                        <ul key={size} className={SIZE_CLASS[size]}>
                            <li>
                                <RouteLink component={SLUG}>Home</RouteLink>
                            </li>
                            <li>
                                <RouteLink component={SLUG}>{size}</RouteLink>
                            </li>
                        </ul>
                    ))}
                </div>
            </DemoSection>
        </div>
    )
}
