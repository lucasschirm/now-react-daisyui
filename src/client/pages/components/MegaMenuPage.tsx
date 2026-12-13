import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import RouteLink from '../../components/RouteLink'

const SLUG = 'megamenu'
const DOCS_URL = 'https://daisyui.com/components/megamenu/'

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
                            <RouteLink component={SLUG}>Analytics</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG}>Automation</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG}>Integrations</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG}>Security</RouteLink>
                        </li>
                    </ul>
                </div>
                <button type="button" popoverTarget={solutions}>
                    Solutions
                </button>
                <div id={solutions} popover="auto" className="w-72 rounded-box bg-base-100 p-4 shadow-xl">
                    <ul className="menu w-full">
                        <li>
                            <RouteLink component={SLUG}>Small business</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG}>Enterprise</RouteLink>
                        </li>
                    </ul>
                </div>
                <RouteLink component={SLUG}>Pricing</RouteLink>
                <RouteLink component={SLUG}>Docs</RouteLink>
            </nav>
        </div>
    )
}

// megamenu-vertical is a popover itself: the nav carries the popover attribute and a button outside it opens it.
// Its items are plain links, so they keep the showcase on this page.
function VerticalMegaMenuDemo({ prefix }: { prefix: string }): JSX.Element {
    const menu = `${prefix}-menu`

    return (
        <div className="flex flex-col items-start gap-3">
            <button type="button" className="btn btn-outline" popoverTarget={menu}>
                Open vertical menu
            </button>
            <nav id={menu} popover="auto" aria-label="Vertical mega menu demo" className="megamenu megamenu-vertical w-64 rounded-box bg-base-100 shadow-xl">
                <RouteLink component={SLUG}>Analytics</RouteLink>
                <RouteLink component={SLUG}>Automation</RouteLink>
                <RouteLink component={SLUG}>Integrations</RouteLink>
                <RouteLink component={SLUG}>Security</RouteLink>
                <RouteLink component={SLUG}>Pricing</RouteLink>
            </nav>
        </div>
    )
}

export default function MegaMenuPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mega Menu</h1>
                <p className="text-base-content/70">
                    A mega menu is a horizontal menu whose items open a larger panel of links. Clicking an item opens
                    its panel. Clicking elsewhere closes it. The panels use the browser's Popover API, so no React
                    state is needed.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI mega menu documentation
                </a>
            </header>

            <DemoSection title="Basic" description="Click Products or Solutions to open a panel.">
                <MegaMenuDemo className={NAV_CLASS.basic} prefix="basic" />
            </DemoSection>

            <DemoSection title="Vertical" description="megamenu-vertical stacks the links in a column inside a popover.">
                <VerticalMegaMenuDemo prefix="vertical" />
            </DemoSection>

            <DemoSection title="Wide" description="megamenu-wide makes the panel as wide as its trigger's anchor.">
                <MegaMenuDemo className={NAV_CLASS.wide} prefix="wide" />
            </DemoSection>

            <DemoSection title="Full" description="megamenu-full makes the panel span the viewport width.">
                <MegaMenuDemo className={NAV_CLASS.full} prefix="full" />
            </DemoSection>

            <DemoSection title="Sizes" description="Each size changes the item height and the font size.">
                <div className="flex flex-col gap-6">
                    <MegaMenuDemo className={NAV_CLASS.xs} prefix="xs" />
                    <MegaMenuDemo className={NAV_CLASS.lg} prefix="lg" />
                </div>
            </DemoSection>
        </div>
    )
}
