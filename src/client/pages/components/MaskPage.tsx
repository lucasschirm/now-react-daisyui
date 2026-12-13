import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Mask is pure CSS: the mask class clips an element to a shape, using the element's own background.
// No images are used, so each shape is a colored block with a label.
const shapes = [
    { label: 'Squircle', className: 'mask mask-squircle grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Circle', className: 'mask mask-circle grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Heart', className: 'mask mask-heart grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Hexagon', className: 'mask mask-hexagon grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Diamond', className: 'mask mask-diamond grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Star', className: 'mask mask-star grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Triangle', className: 'mask mask-triangle grid h-24 w-24 place-items-center bg-primary text-primary-content' },
    { label: 'Pentagon', className: 'mask mask-pentagon grid h-24 w-24 place-items-center bg-primary text-primary-content' },
] as const

export default function MaskPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mask</h1>
                <p className="text-base-content/70">
                    Clips an element to a shape, such as a squircle, a circle or a heart. Masks are most useful on images
                    (avatars and thumbnails). The demos use colored blocks, so the page needs no image files.
                    Mask is pure CSS, with no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/mask/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Mask documentation
                </a>
            </div>

            <DemoSection title="Shapes" description="Each mask clips the same colored block to a different shape.">
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                    {shapes.map((shape) => (
                        <div key={shape.label} className="flex flex-col items-center gap-2">
                            <div className={shape.className}>
                                {shape.label}
                            </div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Squircle on color" description="The same shape with different background colors.">
                <div className="flex flex-wrap gap-4">
                    <div className="mask mask-squircle grid h-20 w-20 place-items-center bg-secondary text-secondary-content">Sec</div>
                    <div className="mask mask-squircle grid h-20 w-20 place-items-center bg-accent text-accent-content">Acc</div>
                    <div className="mask mask-squircle grid h-20 w-20 place-items-center bg-success text-success-content">OK</div>
                    <div className="mask mask-squircle grid h-20 w-20 place-items-center bg-error text-error-content">Err</div>
                </div>
            </DemoSection>
        </div>
    )
}
