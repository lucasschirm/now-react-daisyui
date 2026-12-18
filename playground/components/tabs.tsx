import { Fragment, useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

const LABELS = ['Home', 'Reviews', 'Details'] as const

// Full class names only. Each variant and size is a separate string, so Tailwind can see every class.
const VARIANT_CLASS = {
    box: 'tabs tabs-box',
    border: 'tabs tabs-border',
    lift: 'tabs tabs-lift',
} as const

const SIZE_CLASS = {
    sm: 'tabs tabs-sm',
    lg: 'tabs tabs-lg',
    xl: 'tabs tabs-xl',
} as const

const TAB_CLASS = {
    idle: 'tab',
    active: 'tab tab-active',
    disabled: 'tab tab-disabled',
} as const

// daisyUI shows a panel only when it directly follows its active tab (`.tab-active + .tab-content`), so each
// tab is followed by its own panel inside the tab list. The tab is a button with role="tab", so it never changes the URL.
function TabsDemo({
    className,
    labels = LABELS,
    disabledIndex,
}: {
    className: string
    labels?: readonly string[]
    disabledIndex?: number
}): JSX.Element {
    const [active, setActive] = useState(0)

    return (
        <div role="tablist" className={className}>
            {labels.map((label, index) => {
                const isDisabled = index === disabledIndex
                const isActive = index === active
                const tabClass = isDisabled ? TAB_CLASS.disabled : isActive ? TAB_CLASS.active : TAB_CLASS.idle
                return (
                    <Fragment key={label}>
                        <button
                            type="button"
                            role="tab"
                            className={tabClass}
                            aria-selected={isActive}
                            disabled={isDisabled}
                            onClick={() => setActive(index)}
                        >
                            {label}
                        </button>
                        <div role="tabpanel" className="tab-content border-base-300 bg-base-100 p-6">
                            Showing the {label} tab.
                        </div>
                    </Fragment>
                )
            })}
        </div>
    )
}

function BasicVariation(): JSX.Element {
    return <TabsDemo className={VARIANT_CLASS.box} />
}

function VariantsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <TabsDemo className={VARIANT_CLASS.border} />
            <TabsDemo className={VARIANT_CLASS.lift} />
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <TabsDemo className={SIZE_CLASS.sm} />
            <TabsDemo className={SIZE_CLASS.lg} />
            <TabsDemo className={SIZE_CLASS.xl} />
        </div>
    )
}

function DisabledVariation(): JSX.Element {
    return <TabsDemo className={VARIANT_CLASS.box} labels={['Home', 'Locked', 'Details']} disabledIndex={1} />
}

const tabs: PlaygroundComponent = {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    summary:
        'Tabs switch between panels of content. The active tab is marked with tab-active. The component uses React state to change the active tab, so it needs JavaScript.',
    // daisyUI's docs page is /components/tab/ (singular), so the link uses that path, not the slug.
    docsUrl: 'https://daisyui.com/components/tab/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'Click a tab to move the active marker and the panel.',
            Render: BasicVariation,
        },
        {
            slug: 'variants',
            name: 'Variants',
            description: 'tabs-box, tabs-border and tabs-lift.',
            Render: VariantsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'Each size changes the padding and the font size of the tabs.',
            Render: SizesVariation,
        },
        {
            slug: 'disabled',
            name: 'Disabled',
            description: 'A disabled tab cannot be selected.',
            Render: DisabledVariation,
        },
    ],
}

export default tabs
