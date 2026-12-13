import { Fragment, useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// daisyUI's docs page is /components/tab/ (singular), so the link uses that path, not the slug.
const DOCS_URL = 'https://daisyui.com/components/tab/'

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

export default function TabsPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Tabs</h1>
                <p className="text-base-content/70">
                    Tabs switch between panels of content. The active tab is marked with tab-active. The component
                    uses React state to change the active tab, so it needs JavaScript.
                </p>
                <a className="link link-primary w-fit" href={DOCS_URL} target="_blank" rel="noopener noreferrer">
                    daisyUI tabs documentation
                </a>
            </header>

            <DemoSection title="Basic" description="Click a tab to move the active marker and the panel.">
                <TabsDemo className={VARIANT_CLASS.box} />
            </DemoSection>

            <DemoSection title="Variants" description="tabs-box, tabs-border and tabs-lift.">
                <div className="flex flex-col gap-6">
                    <TabsDemo className={VARIANT_CLASS.border} />
                    <TabsDemo className={VARIANT_CLASS.lift} />
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="Each size changes the padding and the font size of the tabs.">
                <div className="flex flex-col gap-6">
                    <TabsDemo className={SIZE_CLASS.sm} />
                    <TabsDemo className={SIZE_CLASS.lg} />
                    <TabsDemo className={SIZE_CLASS.xl} />
                </div>
            </DemoSection>

            <DemoSection title="Disabled" description="A disabled tab cannot be selected.">
                <TabsDemo className={VARIANT_CLASS.box} labels={['Home', 'Locked', 'Details']} disabledIndex={1} />
            </DemoSection>
        </div>
    )
}
