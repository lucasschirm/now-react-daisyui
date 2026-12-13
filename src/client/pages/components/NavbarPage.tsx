import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import RouteLink from '../../components/RouteLink'

const SLUG = 'navbar'
const DOCS_URL = 'https://daisyui.com/components/navbar/'

// Full class names only. The background and text colors are Tailwind utilities on the navbar.
const COLOR_CLASS = {
    base: 'navbar rounded-box bg-base-200',
    primary: 'navbar rounded-box bg-primary text-primary-content',
    neutral: 'navbar rounded-box bg-neutral text-neutral-content',
} as const

// Demo links use RouteLink to this page, so a click keeps the showcase on ?component=navbar.
export default function NavbarPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Navbar</h1>
                <p className="text-base-content/70">
                    A navbar is a top bar with a start, center and end section. This page only demonstrates the
                    component. The showcase's own navbar is in the app shell. The component is CSS only.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI navbar documentation
                </a>
            </header>

            <DemoSection title="Basic" description="A brand on the start side and links on the end side.">
                <div className={COLOR_CLASS.base}>
                    <div className="navbar-start">
                        <RouteLink component={SLUG} className="btn btn-ghost text-xl">
                            Brand
                        </RouteLink>
                    </div>
                    <div className="navbar-end">
                        <RouteLink component={SLUG} className="btn btn-ghost">
                            Sign in
                        </RouteLink>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Start, center and end" description="The center section holds a horizontal menu.">
                <div className="w-full overflow-x-auto">
                    <div className={`${COLOR_CLASS.base} min-w-max`}>
                        <div className="navbar-start">
                            <RouteLink component={SLUG} className="btn btn-ghost text-xl">
                                Brand
                            </RouteLink>
                        </div>
                        <div className="navbar-center">
                            <ul className="menu menu-horizontal px-1">
                                <li>
                                    <RouteLink component={SLUG}>Home</RouteLink>
                                </li>
                                <li>
                                    <RouteLink component={SLUG}>Reports</RouteLink>
                                </li>
                                <li>
                                    <RouteLink component={SLUG}>Settings</RouteLink>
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
            </DemoSection>

            <DemoSection title="Colors" description="A navbar takes any background color utility.">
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
            </DemoSection>
        </div>
    )
}
