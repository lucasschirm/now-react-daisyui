import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// hover-3d is CSS only. The first child is the card face. The eight children after it are empty layers in a 3x3 grid
// around the face. daisyUI's CSS reads :hover on those layers and tilts the face toward the mouse, so the markup must be
// exactly one face followed by eight layers.
function TiltCard({ className, label }: { className: string; label: string }): JSX.Element {
    return (
        <div className="hover-3d">
            <figure className={className}>
                <div className="flex h-full w-full items-center justify-center text-xl font-bold">{label}</div>
            </figure>
            {Array.from({ length: 8 }, (_, index) => (
                <div key={index} />
            ))}
        </div>
    )
}

export default function Hover3dPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Hover 3D</h1>
                <p className="text-base-content/70">
                    A card that tilts toward the mouse and catches a light shine. The effect is CSS only: move the mouse
                    over the card.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/hover-3d/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Hover 3D
                </a>
            </div>

            <DemoSection title="Tilt card" description="The face follows the pointer across its nine zones.">
                <TiltCard
                    className="h-48 w-64 rounded-2xl sm:w-80 bg-linear-to-br from-primary to-secondary text-primary-content"
                    label="Hover me"
                />
            </DemoSection>

            <DemoSection title="Colors" description="The face is a Tailwind gradient, so any color works.">
                <div className="flex flex-wrap gap-8">
                    <TiltCard
                        className="h-40 w-64 rounded-2xl bg-linear-to-br from-accent to-info text-accent-content"
                        label="Accent"
                    />
                    <TiltCard
                        className="h-40 w-64 rounded-2xl bg-linear-to-br from-success to-warning text-success-content"
                        label="Success"
                    />
                    <TiltCard
                        className="h-40 w-64 rounded-2xl bg-linear-to-br from-neutral to-primary text-neutral-content"
                        label="Neutral"
                    />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="The face sets the size. The layers scale with it.">
                <div className="flex flex-wrap items-end gap-8">
                    <TiltCard className="h-32 w-48 rounded-xl bg-base-300 text-base-content" label="Small" />
                    <TiltCard className="h-48 w-72 rounded-2xl bg-base-300 text-base-content" label="Medium" />
                    <TiltCard className="h-64 w-64 rounded-3xl sm:w-96 bg-base-300 text-base-content" label="Large" />
                </div>
            </DemoSection>
        </div>
    )
}
