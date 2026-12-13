import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A small generated picture, inlined as a data URI so the page needs no external file.
const PORTRAIT_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
    '<rect width="100" height="100" fill="#f59e0b"/>' +
    '<circle cx="50" cy="40" r="18" fill="#7c2d12"/>' +
    '<path d="M18 100 Q50 52 82 100Z" fill="#7c2d12"/>' +
    '</svg>'
const PORTRAIT_SRC = `data:image/svg+xml,${encodeURIComponent(PORTRAIT_SVG)}`

export default function AvatarPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Avatar</h1>
                <p className="text-base-content/70">
                    A picture or initials that represent a user. Avatars are pure CSS: no JavaScript is needed.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/avatar/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI avatar documentation
                </a>
            </div>

            <DemoSection title="Image" description="The image fills a rounded box. The outer div sets the size.">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="avatar">
                        <div className="w-24 rounded">
                            <img src={PORTRAIT_SRC} alt="Sample portrait" />
                        </div>
                    </div>
                    <div className="avatar">
                        <div className="w-16 rounded-full">
                            <img src={PORTRAIT_SRC} alt="Sample portrait, round" />
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection
                title="Placeholder"
                description="Without an image, the avatar shows initials on a colored background."
            >
                <div className="flex flex-wrap items-center gap-4">
                    <div className="avatar avatar-placeholder">
                        <div className="w-16 rounded-full bg-neutral text-neutral-content">
                            <span className="text-xl">AB</span>
                        </div>
                    </div>
                    <div className="avatar avatar-placeholder">
                        <div className="w-16 rounded-full bg-primary text-primary-content">
                            <span className="text-xl">CD</span>
                        </div>
                    </div>
                    <div className="avatar avatar-placeholder">
                        <div className="w-16 rounded-full bg-secondary text-secondary-content">
                            <span className="text-xl">EF</span>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Masks" description="A mask clips the image to a shape. Add a mask class to the inner div.">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="avatar">
                        <div className="mask mask-squircle w-24">
                            <img src={PORTRAIT_SRC} alt="Squircle mask" />
                        </div>
                    </div>
                    <div className="avatar">
                        <div className="mask mask-hexagon w-24">
                            <img src={PORTRAIT_SRC} alt="Hexagon mask" />
                        </div>
                    </div>
                    <div className="avatar">
                        <div className="mask mask-star w-24">
                            <img src={PORTRAIT_SRC} alt="Star mask" />
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection
                title="Group"
                description="avatar-group overlaps the avatars. Negative spacing and a border make the overlap visible."
            >
                <div className="avatar-group -space-x-6">
                    <div className="avatar">
                        <div className="w-12">
                            <img src={PORTRAIT_SRC} alt="Group member 1" />
                        </div>
                    </div>
                    <div className="avatar">
                        <div className="w-12">
                            <img src={PORTRAIT_SRC} alt="Group member 2" />
                        </div>
                    </div>
                    <div className="avatar avatar-placeholder">
                        <div className="w-12 bg-neutral text-neutral-content">
                            <span>+3</span>
                        </div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Status" description="avatar-online and avatar-offline add a status dot.">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="avatar avatar-online">
                        <div className="w-16 rounded-full">
                            <img src={PORTRAIT_SRC} alt="Online" />
                        </div>
                    </div>
                    <div className="avatar avatar-offline">
                        <div className="w-16 rounded-full">
                            <img src={PORTRAIT_SRC} alt="Offline" />
                        </div>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
