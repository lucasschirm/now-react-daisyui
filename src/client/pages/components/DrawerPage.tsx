import { useState } from 'react'
import type { ChangeEvent, JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// This drawer is a self-contained demo, not the app shell's drawer. The shell uses the checkbox id `showcase-drawer`,
// so this demo uses its own id. Two drawers with the same id would make the labels control the wrong one.
const demoDrawerId = 'layout-demo-drawer'

// daisyUI's drawer-side is position: fixed to the viewport. In the demo it is overridden with `absolute h-full`, so it
// stays in the bounded box below. The `.drawer` wrapper is also h-full, because the absolute drawer-side measures
// against its nearest positioned ancestor. The bounded box is `relative`, has a fixed height, and is `overflow-hidden`.
function DemoDrawer(): JSX.Element {
    const [open, setOpen] = useState(false)

    function onChange(event: ChangeEvent<HTMLInputElement>) {
        setOpen(event.target.checked)
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="relative h-64 overflow-hidden rounded-box border border-base-300 bg-base-200">
                <div className="drawer h-full">
                    <input id={demoDrawerId} type="checkbox" className="drawer-toggle" checked={open} onChange={onChange} />
                    <div className="drawer-content flex h-full flex-col items-center justify-center gap-4 p-4">
                        <p className="text-center text-base-content/70">The page content stays visible here.</p>
                        <label htmlFor={demoDrawerId} className="btn btn-primary">
                            Toggle drawer
                        </label>
                    </div>
                    <div className="drawer-side absolute h-full">
                        <label htmlFor={demoDrawerId} aria-label="Close demo drawer" className="drawer-overlay"></label>
                        <ul className="menu min-h-full w-60 bg-base-100 p-4 text-base-content">
                            <li className="menu-title">Demo menu</li>
                            <li>
                                <button type="button">Dashboard</button>
                            </li>
                            <li>
                                <button type="button">Settings</button>
                            </li>
                            <li>
                                <label htmlFor={demoDrawerId}>Close</label>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
            <p className="text-sm text-base-content/70" aria-live="polite">
                Demo drawer is {open ? 'open' : 'closed'}.
            </p>
        </div>
    )
}

export default function DrawerPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Drawer</h1>
                <p className="text-base-content/70">
                    A sidebar that slides in beside the page content. It is driven by a hidden checkbox, so it opens and closes
                    without JavaScript. The demo below is self-contained and separate from the app&apos;s own sidebar.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/drawer/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Drawer documentation
                </a>
            </div>

            <DemoSection
                title="Contained drawer"
                description="Toggle the drawer with the button, or click the dimmed overlay to close it. The drawer stays inside this box."
            >
                <DemoDrawer />
            </DemoSection>

            <DemoSection title="About this demo" description="Why it is set up this way.">
                <ul className="list-inside list-disc text-base-content/70">
                    <li>The app shell has its own drawer with the id showcase-drawer. This demo uses its own id, so it never touches the shell.</li>
                    <li>daisyUI positions drawer-side to the viewport. The demo overrides that with absolute h-full inside a relative box, so the drawer stays in the demo.</li>
                    <li>The label on the page toggles the checkbox, and the overlay label closes it.</li>
                </ul>
            </DemoSection>
        </div>
    )
}
