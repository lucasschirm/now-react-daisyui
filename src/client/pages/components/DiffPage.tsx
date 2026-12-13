import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A diff shows two items on top of each other. The diff-resizer is a native CSS resize handle:
// drag it left and right with the mouse to reveal more of one item.
export default function DiffPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Diff</h1>
                <p className="text-base-content/70">
                    A before and after comparison. Drag the handle to compare two items. The drag is the browser's native
                    CSS resize, so the component needs no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/diff/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI diff documentation
                </a>
            </div>

            <DemoSection title="Comparison" description="Drag the handle left or right with the mouse.">
                <figure className="diff aspect-16/9 w-full rounded-box" tabIndex={0}>
                    <div className="diff-item-1">
                        <div className="grid h-full place-content-center bg-primary text-4xl font-black text-primary-content">
                            BEFORE
                        </div>
                    </div>
                    <div className="diff-item-2">
                        <div className="grid h-full place-content-center bg-secondary text-4xl font-black text-secondary-content">
                            AFTER
                        </div>
                    </div>
                    <div className="diff-resizer" />
                </figure>
            </DemoSection>

            <DemoSection title="Shorter" description="The same diff with a shorter height.">
                <figure className="diff aspect-video w-full max-w-md rounded-box" tabIndex={0}>
                    <div className="diff-item-1">
                        <div className="grid h-full place-content-center bg-accent text-2xl font-bold text-accent-content">
                            OLD
                        </div>
                    </div>
                    <div className="diff-item-2">
                        <div className="grid h-full place-content-center bg-success text-2xl font-bold text-success-content">
                            NEW
                        </div>
                    </div>
                    <div className="diff-resizer" />
                </figure>
            </DemoSection>
        </div>
    )
}
