import { useState } from 'react'
import type { JSX } from 'react'
import PlaygroundLink from '../shell/PlaygroundLink'
import type { PlaygroundComponent } from '../registry'

const SLUG = 'link'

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

// PlaygroundLink to this page keeps the playground on ?component=link. A plain click only changes the query string
// to the same value, so the page does not leave. The button below shows a link-styled control that stays on the page.
function DefaultVariation(): JSX.Element {
    return (
        <PlaygroundLink component={SLUG} className={COLOR_CLASS.default}>
            Default link
        </PlaygroundLink>
    )
}

function HoverVariation(): JSX.Element {
    return (
        <PlaygroundLink component={SLUG} className={HOVER_CLASS}>
            Underline on hover
        </PlaygroundLink>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap gap-4">
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.primary}>
                Primary
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.secondary}>
                Secondary
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.accent}>
                Accent
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.neutral}>
                Neutral
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.info}>
                Info
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.success}>
                Success
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.warning}>
                Warning
            </PlaygroundLink>
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.error}>
                Error
            </PlaygroundLink>
        </div>
    )
}

function InTextVariation(): JSX.Element {
    return (
        <p className="text-base-content/80">
            Read the{' '}
            <PlaygroundLink component={SLUG} className={COLOR_CLASS.primary}>
                release notes
            </PlaygroundLink>{' '}
            before you update the app.
        </p>
    )
}

function ButtonStyledAsLinkVariation(): JSX.Element {
    const [clicks, setClicks] = useState(0)

    return (
        <div className="flex flex-wrap items-center gap-4">
            <button type="button" className={COLOR_CLASS.primary} onClick={() => setClicks((count) => count + 1)}>
                Count clicks
            </button>
            <span className="text-base-content/70">Clicks: {clicks}</span>
        </div>
    )
}

const link: PlaygroundComponent = {
    slug: 'link',
    name: 'Link',
    category: 'Navigation',
    summary:
        'A link is a text element styled as a link. daisyUI adds the underline, the hover state and the color. The component is CSS only.',
    docsUrl: 'https://daisyui.com/components/link/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'The link class alone. The text stays the base color.',
            Render: DefaultVariation,
        },
        {
            slug: 'hover',
            name: 'Hover',
            description: 'link-hover shows the underline only on hover.',
            Render: HoverVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'One link per daisyUI color.',
            Render: ColorsVariation,
        },
        {
            slug: 'in-text',
            name: 'In text',
            description: 'A link inside a paragraph inherits the surrounding text size.',
            Render: InTextVariation,
        },
        {
            slug: 'button-styled-as-a-link',
            name: 'Button styled as a link',
            description: 'A button keeps the link look without a URL.',
            Render: ButtonStyledAsLinkVariation,
        },
    ],
}

export default link
