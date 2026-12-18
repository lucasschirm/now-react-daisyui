import type { JSX } from 'react'
import PlaygroundLink from '../shell/PlaygroundLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'megamenu'

// Full class names only. Each variant is a separate string, so Tailwind can see every class.
const NAV_CLASS = {
    basic: 'megamenu',
    wide: 'megamenu megamenu-wide',
    full: 'megamenu megamenu-full',
    xs: 'megamenu megamenu-xs',
    lg: 'megamenu megamenu-lg',
} as const

// A top-level item with a panel is a button with popovertarget. The panel is a sibling with the popover attribute.
// The browser's Popover API does the open, close and light-dismiss work, so this page needs no React state.
// Each demo passes its own prefix, so the popover ids stay unique on the page.
function MegaMenuDemo({ className, prefix }: { className: string; prefix: string }): JSX.Element {
    const products = `${prefix}-products`
    const solutions = `${prefix}-solutions`

    return (
        <div className="w-full overflow-x-auto">
            <nav className={className} aria-label="Mega menu demo">
                <span className="megamenu-active" aria-hidden="true" />
                <button type="button" popoverTarget={products}>
                    Products
                </button>
                <div id={products} popover="auto" className="w-72 rounded-box bg-base-100 p-4 shadow-xl">
                    <ul className="menu w-full">
                        <li>
                            <PlaygroundLink component={SLUG}>Analytics</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Automation</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Integrations</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Security</PlaygroundLink>
                        </li>
                    </ul>
                </div>
                <button type="button" popoverTarget={solutions}>
                    Solutions
                </button>
                <div id={solutions} popover="auto" className="w-72 rounded-box bg-base-100 p-4 shadow-xl">
                    <ul className="menu w-full">
                        <li>
                            <PlaygroundLink component={SLUG}>Small business</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Enterprise</PlaygroundLink>
                        </li>
                    </ul>
                </div>
                <PlaygroundLink component={SLUG}>Pricing</PlaygroundLink>
                <PlaygroundLink component={SLUG}>Docs</PlaygroundLink>
            </nav>
        </div>
    )
}

// megamenu-vertical is a popover itself: the nav carries the popover attribute and a button outside it opens it.
// Its items are plain links, so they keep the playground on this page.
function VerticalMegaMenuDemo({ prefix }: { prefix: string }): JSX.Element {
    const menu = `${prefix}-menu`

    return (
        <div className="flex flex-col items-start gap-3">
            <button type="button" className="btn btn-outline" popoverTarget={menu}>
                Open vertical menu
            </button>
            <nav id={menu} popover="auto" aria-label="Vertical mega menu demo" className="megamenu megamenu-vertical w-64 rounded-box bg-base-100 shadow-xl">
                <PlaygroundLink component={SLUG}>Analytics</PlaygroundLink>
                <PlaygroundLink component={SLUG}>Automation</PlaygroundLink>
                <PlaygroundLink component={SLUG}>Integrations</PlaygroundLink>
                <PlaygroundLink component={SLUG}>Security</PlaygroundLink>
                <PlaygroundLink component={SLUG}>Pricing</PlaygroundLink>
            </nav>
        </div>
    )
}

function BasicVariation(): JSX.Element {
    return <MegaMenuDemo className={NAV_CLASS.basic} prefix="basic" />
}

function VerticalVariation(): JSX.Element {
    return <VerticalMegaMenuDemo prefix="vertical" />
}

function WideVariation(): JSX.Element {
    return <MegaMenuDemo className={NAV_CLASS.wide} prefix="wide" />
}

function FullVariation(): JSX.Element {
    return <MegaMenuDemo className={NAV_CLASS.full} prefix="full" />
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <MegaMenuDemo className={NAV_CLASS.xs} prefix="xs" />
            <MegaMenuDemo className={NAV_CLASS.lg} prefix="lg" />
        </div>
    )
}

const megamenu: PlaygroundComponent = {
    slug: 'megamenu',
    name: 'Mega Menu',
    category: 'Navigation',
    summary:
        "A mega menu is a horizontal menu whose items open a larger panel of links. Clicking an item opens its panel. Clicking elsewhere closes it. The panels use the browser's Popover API, so no React state is needed.",
    docsUrl: 'https://daisyui.com/components/megamenu/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'Click Products or Solutions to open a panel.',
            Render: BasicVariation,
        },
        {
            slug: 'vertical',
            name: 'Vertical',
            description: 'megamenu-vertical stacks the links in a column inside a popover.',
            Render: VerticalVariation,
        },
        {
            slug: 'wide',
            name: 'Wide',
            description: "megamenu-wide makes the panel as wide as its trigger's anchor.",
            Render: WideVariation,
        },
        {
            slug: 'full',
            name: 'Full',
            description: 'megamenu-full makes the panel span the viewport width.',
            Render: FullVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'Each size changes the item height and the font size.',
            Render: SizesVariation,
        },
    ],
}

export default megamenu
