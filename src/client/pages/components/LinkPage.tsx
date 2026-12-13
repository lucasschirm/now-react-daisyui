import { useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'
import RouteLink from '../../components/RouteLink'

const SLUG = 'link'
const DOCS_URL = 'https://daisyui.com/components/link/'

// Full class names only. Each color is a separate string, so Tailwind can see every class.
const COLOR_CLASS = {
    default: 'link',
    primary: 'link link-primary',
    secondary: 'link link-secondary',
    accent: 'link link-accent',
    neutral: 'link link-neutral',
    info: 'link link-info',
    success: 'link link-success',
    warning: 'link link-warning',
    error: 'link link-error',
} as const

const HOVER_CLASS = 'link link-hover'

// RouteLink to this page keeps the showcase on ?component=link. A plain click only changes the query string
// to the same value, so the page does not leave. The button below shows a link-styled control that stays on the page.
export default function LinkPage(): JSX.Element {
    const [clicks, setClicks] = useState(0)

    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Link</h1>
                <p className="text-base-content/70">
                    A link is a text element styled as a link. daisyUI adds the underline, the hover state and the
                    color. The component is CSS only.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI link documentation
                </a>
            </header>

            <DemoSection title="Default" description="The link class alone. The text stays the base color.">
                <RouteLink component={SLUG} className={COLOR_CLASS.default}>
                    Default link
                </RouteLink>
            </DemoSection>

            <DemoSection title="Hover" description="link-hover shows the underline only on hover.">
                <RouteLink component={SLUG} className={HOVER_CLASS}>
                    Underline on hover
                </RouteLink>
            </DemoSection>

            <DemoSection title="Colors" description="One link per daisyUI color.">
                <div className="flex flex-wrap gap-4">
                    <RouteLink component={SLUG} className={COLOR_CLASS.primary}>
                        Primary
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.secondary}>
                        Secondary
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.accent}>
                        Accent
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.neutral}>
                        Neutral
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.info}>
                        Info
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.success}>
                        Success
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.warning}>
                        Warning
                    </RouteLink>
                    <RouteLink component={SLUG} className={COLOR_CLASS.error}>
                        Error
                    </RouteLink>
                </div>
            </DemoSection>

            <DemoSection title="In text" description="A link inside a paragraph inherits the surrounding text size.">
                <p className="text-base-content/80">
                    Read the{' '}
                    <RouteLink component={SLUG} className={COLOR_CLASS.primary}>
                        release notes
                    </RouteLink>{' '}
                    before you update the app.
                </p>
            </DemoSection>

            <DemoSection title="Button styled as a link" description="A button keeps the link look without a URL.">
                <div className="flex flex-wrap items-center gap-4">
                    <button type="button" className={COLOR_CLASS.primary} onClick={() => setClicks((count) => count + 1)}>
                        Count clicks
                    </button>
                    <span className="text-base-content/70">Clicks: {clicks}</span>
                </div>
            </DemoSection>
        </div>
    )
}
