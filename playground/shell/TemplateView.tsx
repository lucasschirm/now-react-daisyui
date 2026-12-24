import type { JSX } from 'react'
import { PageHeaderScope, resolvePageHeader, usePageHeaderOverride } from '../components/shell/pageHeader'
import type { PlaygroundTemplate } from '../templates'

// One template as a live page: the showcase shell's page surface and header strip (src/client/components/shell/Shell.tsx),
// with the page below. The page can change its header while it runs, through usePageHeader.
export default function TemplateView({ template }: { template: PlaygroundTemplate }): JSX.Element {
    const { slug, name, icon, subtitle, fill, Page } = template
    const [override, writeOverride] = usePageHeaderOverride(slug)
    const header = resolvePageHeader({ icon, title: name, subtitle }, override)
    const Icon = header.icon
    const rootClass = fill
        ? 'flex min-h-0 flex-1 flex-col gap-4 rounded-box bg-es-surface p-4'
        : 'flex flex-col gap-4 rounded-box bg-es-surface p-4'
    return (
        <div className={rootClass} data-playground-template={slug}>
            <header className="flex min-w-0 items-center gap-3">
                <Icon size={24} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                <div className="flex min-w-0 flex-col">
                    <h1 className="truncate text-xl leading-7 font-semibold">{header.title}</h1>
                    {header.subtitle && (
                        <p className="truncate text-sm leading-5 text-base-content/70">{header.subtitle}</p>
                    )}
                </div>
            </header>
            <PageHeaderScope pageKey={slug} write={writeOverride}>
                <Page />
            </PageHeaderScope>
        </div>
    )
}
