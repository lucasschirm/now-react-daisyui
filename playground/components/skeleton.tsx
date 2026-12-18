import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A skeleton is a grey block that stands in for content while it loads. The shimmer is part of the class,
// so this page is pure CSS. The shapes are full Tailwind size classes.
function TextVariation(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
        </div>
    )
}

function AvatarVariation(): JSX.Element {
    return (
        <div className="flex items-center gap-4">
            <div className="skeleton h-16 w-16 shrink-0 rounded-full" />
            <div className="flex flex-col gap-3">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-4 w-20" />
            </div>
        </div>
    )
}

function CardVariation(): JSX.Element {
    return (
        <div className="flex w-full max-w-xs flex-col gap-4">
            <div className="skeleton h-32 w-full" />
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-full" />
        </div>
    )
}

const skeleton: PlaygroundComponent = {
    slug: 'skeleton',
    name: 'Skeleton',
    category: 'Feedback',
    summary: 'A placeholder shaped like the content that will load. It is pure CSS, so the page needs no JavaScript.',
    docsUrl: 'https://daisyui.com/components/skeleton/',
    variations: [
        {
            slug: 'text',
            name: 'Text',
            description: 'Bars that stand in for lines of text.',
            Render: TextVariation,
        },
        {
            slug: 'avatar',
            name: 'Avatar',
            description: 'A circle with a line of text beside it.',
            Render: AvatarVariation,
        },
        {
            slug: 'card',
            name: 'Card',
            description: 'A block for an image, with text under it.',
            Render: CardVariation,
        },
    ],
}

export default skeleton
