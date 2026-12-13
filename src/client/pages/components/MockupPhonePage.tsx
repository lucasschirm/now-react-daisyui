import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A phone frame: a camera notch above the display. The display holds the content, so it is sized by the frame.
export default function MockupPhonePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mockup Phone</h1>
                <p className="text-base-content/70">
                    A phone frame with a camera notch. The frame scales to its container, and the display holds any content.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/mockup-phone/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Mockup Phone documentation
                </a>
            </div>

            <DemoSection title="Default" description="A phone frame with a short text block on the screen.">
                <div className="w-64">
                    <div className="mockup-phone">
                        <div className="mockup-phone-camera"></div>
                        <div className="mockup-phone-display bg-base-200 flex flex-col justify-center gap-2 p-6">
                            <h3 className="text-lg font-bold">Welcome</h3>
                            <p className="text-base-content/70 text-sm">The screen of the phone holds any content.</p>
                            <button type="button" className="btn btn-primary btn-sm w-fit">
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Colored screen" description="The same frame with a colored screen.">
                <div className="w-64">
                    <div className="mockup-phone">
                        <div className="mockup-phone-camera"></div>
                        <div className="mockup-phone-display bg-primary text-primary-content flex flex-col justify-center gap-2 p-6">
                            <h3 className="text-lg font-bold">Hello</h3>
                            <p className="text-sm opacity-80">A colored screen uses the primary color of the theme.</p>
                        </div>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
