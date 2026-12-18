import type { JSX } from 'react'
import PlaygroundLink from '../shell/PlaygroundLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'breadcrumbs'

// Full class names only. The text size comes from a Tailwind utility on the wrapper.
const SIZE_CLASS = {
    xs: 'breadcrumbs text-xs',
    sm: 'breadcrumbs text-sm',
    lg: 'breadcrumbs text-lg',
} as const

function DocumentIcon(): JSX.Element {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 stroke-current" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
    )
}

function BasicVariation(): JSX.Element {
    return (
        <div className="breadcrumbs">
            <ul>
                <li>
                    <PlaygroundLink component={SLUG}>Home</PlaygroundLink>
                </li>
                <li>
                    <PlaygroundLink component={SLUG}>Documents</PlaygroundLink>
                </li>
                <li>Add document</li>
            </ul>
        </div>
    )
}

function WithIconsVariation(): JSX.Element {
    return (
        <div className="breadcrumbs">
            <ul>
                <li>
                    <PlaygroundLink component={SLUG}>Home</PlaygroundLink>
                </li>
                <li>
                    <PlaygroundLink component={SLUG} className="inline-flex items-center gap-2">
                        <DocumentIcon />
                        Documents
                    </PlaygroundLink>
                </li>
                <li>
                    <span className="inline-flex items-center gap-2">
                        <DocumentIcon />
                        Add document
                    </span>
                </li>
            </ul>
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-3">
            {(Object.keys(SIZE_CLASS) as (keyof typeof SIZE_CLASS)[]).map((size) => (
                <div key={size} className={SIZE_CLASS[size]}>
                    <ul>
                        <li>
                            <PlaygroundLink component={SLUG}>Home</PlaygroundLink>
                        </li>
                        <li>
                            <PlaygroundLink component={SLUG}>Documents</PlaygroundLink>
                        </li>
                        <li>{size}</li>
                    </ul>
                </div>
            ))}
        </div>
    )
}

const breadcrumbs: PlaygroundComponent = {
    slug: 'breadcrumbs',
    name: 'Breadcrumbs',
    category: 'Navigation',
    summary:
        'Breadcrumbs show where the current page sits in a hierarchy. daisyUI styles a plain list, so the component is CSS only.',
    docsUrl: 'https://daisyui.com/components/breadcrumbs/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'A list of links. The last item is the current page.',
            Render: BasicVariation,
        },
        {
            slug: 'with-icons',
            name: 'With icons',
            description: 'An icon before each item label.',
            Render: WithIconsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'The size comes from the text size of the wrapper.',
            Render: SizesVariation,
        },
    ],
}

export default breadcrumbs
