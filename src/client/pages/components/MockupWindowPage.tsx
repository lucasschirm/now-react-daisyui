import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A window frame: a row of dots above the content, with no address bar.
export default function MockupWindowPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mockup Window</h1>
                <p className="text-base-content/70">
                    A desktop window frame with a row of dots above the content. Use it for an app or a dialog that is not in a
                    browser.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/mockup-window/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Mockup Window documentation
                </a>
            </div>

            <DemoSection title="Default" description="A window frame with a centered button.">
                <div className="mockup-window border-base-300 bg-base-200 border">
                    <div className="flex justify-center px-4 py-16">
                        <button type="button" className="btn btn-primary">
                            Hello
                        </button>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Text content" description="A window frame with a short text block.">
                <div className="mockup-window border-base-300 bg-base-200 border">
                    <div className="border-base-300 border-t p-6">
                        <h3 className="text-xl font-bold">Settings</h3>
                        <p className="text-base-content/70 mt-2">
                            A window frame holds any content. This block has a heading and a paragraph.
                        </p>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
