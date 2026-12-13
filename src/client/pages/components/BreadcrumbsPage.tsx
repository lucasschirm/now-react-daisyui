import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import RouteLink from '../../components/RouteLink'

const SLUG = 'breadcrumbs'
const DOCS_URL = 'https://daisyui.com/components/breadcrumbs/'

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

// Demo links use RouteLink to this page, so a click keeps the showcase on ?component=breadcrumbs.
export default function BreadcrumbsPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Breadcrumbs</h1>
                <p className="text-base-content/70">
                    Breadcrumbs show where the current page sits in a hierarchy. daisyUI styles a plain list, so the
                    component is CSS only.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI breadcrumbs documentation
                </a>
            </header>

            <DemoSection title="Basic" description="A list of links. The last item is the current page.">
                <div className="breadcrumbs">
                    <ul>
                        <li>
                            <RouteLink component={SLUG}>Home</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG}>Documents</RouteLink>
                        </li>
                        <li>Add document</li>
                    </ul>
                </div>
            </DemoSection>

            <DemoSection title="With icons" description="An icon before each item label.">
                <div className="breadcrumbs">
                    <ul>
                        <li>
                            <RouteLink component={SLUG}>Home</RouteLink>
                        </li>
                        <li>
                            <RouteLink component={SLUG} className="inline-flex items-center gap-2">
                                <DocumentIcon />
                                Documents
                            </RouteLink>
                        </li>
                        <li>
                            <span className="inline-flex items-center gap-2">
                                <DocumentIcon />
                                Add document
                            </span>
                        </li>
                    </ul>
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="The size comes from the text size of the wrapper.">
                <div className="flex flex-col gap-3">
                    {(Object.keys(SIZE_CLASS) as (keyof typeof SIZE_CLASS)[]).map((size) => (
                        <div key={size} className={SIZE_CLASS[size]}>
                            <ul>
                                <li>
                                    <RouteLink component={SLUG}>Home</RouteLink>
                                </li>
                                <li>
                                    <RouteLink component={SLUG}>Documents</RouteLink>
                                </li>
                                <li>{size}</li>
                            </ul>
                        </div>
                    ))}
                </div>
            </DemoSection>
        </div>
    )
}
