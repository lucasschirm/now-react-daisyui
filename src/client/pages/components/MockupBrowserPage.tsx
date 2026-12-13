import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A browser frame: a toolbar with dots and an address bar, and the page content below it.
// The content is static. The links inside point at the current page, so they never leave the showcase.
export default function MockupBrowserPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mockup Browser</h1>
                <p className="text-base-content/70">
                    A browser window frame with a toolbar and an address bar. The frame is pure CSS: put any content inside it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/mockup-browser/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Mockup Browser documentation
                </a>
            </div>

            <DemoSection title="Default" description="A browser frame with a card inside.">
                <div className="mockup-browser border-base-300 border">
                    <div className="mockup-browser-toolbar">
                        <div className="input">https://daisyui.com</div>
                    </div>
                    <div className="border-base-300 flex justify-center border-t px-4 py-16">
                        <div className="card bg-base-200 w-full max-w-sm shadow">
                            <div className="card-body">
                                <h3 className="card-title">Hello from inside the frame</h3>
                                <p className="text-base-content/70">The content inside a mockup is ordinary daisyUI markup.</p>
                                <div className="card-actions justify-end">
                                    <a className="btn btn-primary" href="?component=mockup-browser">
                                        Open
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Text content" description="A browser frame with a short text block.">
                <div className="mockup-browser border-base-300 border">
                    <div className="mockup-browser-toolbar">
                        <div className="input">https://example.com/about</div>
                    </div>
                    <div className="border-base-300 border-t p-6">
                        <h3 className="text-xl font-bold">About this site</h3>
                        <p className="text-base-content/70 mt-2">
                            A mockup frame holds any page content. This block is plain text with a heading and a paragraph.
                        </p>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
