import type { JSX } from 'react'
import DemoLink from '../shell/DemoLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'navbar'

// Full class names only. The background and text colors are Tailwind utilities on the navbar.
const COLOR_CLASS = {
    base: 'navbar rounded-box bg-base-200',
    primary: 'navbar rounded-box bg-primary text-primary-content',
    neutral: 'navbar rounded-box bg-neutral text-neutral-content',
} as const

// Demo links use DemoLink, which sets only the component parameter and keeps the variation, so a click stays on this
// page and variation.
function BasicVariation(): JSX.Element {
    return (
        <div className={COLOR_CLASS.base}>
            <div className="navbar-start">
                <DemoLink component={SLUG} className="btn btn-ghost text-xl">
                    Brand
                </DemoLink>
            </div>
            <div className="navbar-end">
                <DemoLink component={SLUG} className="btn btn-ghost">
                    Sign in
                </DemoLink>
            </div>
        </div>
    )
}

function StartCenterAndEndVariation(): JSX.Element {
    return (
        <div className="w-full overflow-x-auto">
            <div className={`${COLOR_CLASS.base} min-w-max`}>
                <div className="navbar-start">
                    <DemoLink component={SLUG} className="btn btn-ghost text-xl">
                        Brand
                    </DemoLink>
                </div>
                <div className="navbar-center">
                    <ul className="menu menu-horizontal px-1">
                        <li>
                            <DemoLink component={SLUG}>Home</DemoLink>
                        </li>
                        <li>
                            <DemoLink component={SLUG}>Reports</DemoLink>
                        </li>
                        <li>
                            <DemoLink component={SLUG}>Settings</DemoLink>
                        </li>
                    </ul>
                </div>
                <div className="navbar-end">
                    <button type="button" className="btn btn-ghost">
                        Menu
                    </button>
                </div>
            </div>
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            <div className={COLOR_CLASS.base}>
                <div className="navbar-start">
                    <span className="px-4 text-lg font-semibold">Base</span>
                </div>
            </div>
            <div className={COLOR_CLASS.primary}>
                <div className="navbar-start">
                    <span className="px-4 text-lg font-semibold">Primary</span>
                </div>
            </div>
            <div className={COLOR_CLASS.neutral}>
                <div className="navbar-start">
                    <span className="px-4 text-lg font-semibold">Neutral</span>
                </div>
            </div>
        </div>
    )
}

const navbar: PlaygroundComponent = {
    slug: 'navbar',
    name: 'Navbar',
    category: 'Navigation',
    summary:
        "A navbar is a top bar with a start, center and end section. This page only demonstrates the component. The showcase's own navbar is in the app shell. The component is CSS only.",
    docsUrl: 'https://daisyui.com/components/navbar/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'A brand on the start side and links on the end side.',
            Render: BasicVariation,
        },
        {
            slug: 'start-center-and-end',
            name: 'Start, center and end',
            description: 'The center section holds a horizontal menu.',
            Render: StartCenterAndEndVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'A navbar takes any background color utility.',
            Render: ColorsVariation,
        },
    ],
}

export default navbar
