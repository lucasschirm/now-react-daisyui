import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// A skeleton is a grey block that stands in for content while it loads. The shimmer is part of the class,
// so this page is pure CSS. The shapes are full Tailwind size classes.
export default function SkeletonPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Skeleton</h1>
                <p className="text-base-content/70">
                    A placeholder shaped like the content that will load. It is pure CSS, so the page needs no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/skeleton/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Skeleton documentation
                </a>
            </div>

            <DemoSection title="Text" description="Bars that stand in for lines of text.">
                <div className="flex w-full max-w-md flex-col gap-3">
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-2/3" />
                </div>
            </DemoSection>

            <DemoSection title="Avatar" description="A circle with a line of text beside it.">
                <div className="flex items-center gap-4">
                    <div className="skeleton h-16 w-16 shrink-0 rounded-full" />
                    <div className="flex flex-col gap-3">
                        <div className="skeleton h-4 w-32" />
                        <div className="skeleton h-4 w-20" />
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Card" description="A block for an image, with text under it.">
                <div className="flex w-full max-w-xs flex-col gap-4">
                    <div className="skeleton h-32 w-full" />
                    <div className="skeleton h-4 w-28" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-full" />
                </div>
            </DemoSection>
        </div>
    )
}
