import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

// What the shell's header strip shows: the icon, the title (the page's <h1>) and the subtitle. See "Page header" in
// docs/showcase-shell.md. The registry entry of the current page gives the defaults; a page can override any field with
// usePageHeader.
export type PageHeader = { icon: LucideIcon; title: string; subtitle?: string }
export type PageHeaderOverride = Partial<PageHeader>

// Writes (or clears, with null) the override of the page rendered under pageKey.
export type PageHeaderWrite = (pageKey: string, override: PageHeaderOverride | null) => void

type Scope = { pageKey: string; write: PageHeaderWrite }

const PageHeaderContext = createContext<Scope | null>(null)

// Wraps the page element. The key travels with the element, so the copy of the old page that PageFade keeps on screen
// during the fade still writes under the old key, and App ignores it.
export function PageHeaderScope(props: { pageKey: string; write: PageHeaderWrite; children: ReactNode }): JSX.Element {
    const { pageKey, write, children } = props
    const scope = useMemo(() => ({ pageKey, write }), [pageKey, write])
    return <PageHeaderContext.Provider value={scope}>{children}</PageHeaderContext.Provider>
}

// Holds the override for App. Only the override written under the current page key is returned, so an override never
// outlives its page.
export function usePageHeaderOverride(pageKey: string): [PageHeaderOverride | null, PageHeaderWrite] {
    const [stored, setStored] = useState<{ pageKey: string; override: PageHeaderOverride } | null>(null)
    const write = useCallback<PageHeaderWrite>((key, override) => {
        setStored((previous) => {
            if (override) return { pageKey: key, override }
            return previous?.pageKey === key ? null : previous
        })
    }, [])
    return [stored?.pageKey === pageKey ? stored.override : null, write]
}

// Called by a page to replace fields of its header while it is on screen. Fields left out keep the registry value.
// Call it once per page: each call replaces the whole override, so a second caller would overwrite the first.
export function usePageHeader(override: PageHeaderOverride): void {
    const scope = useContext(PageHeaderContext)
    const { icon, title, subtitle } = override
    useEffect(() => {
        if (!scope) return
        const { pageKey, write } = scope
        write(pageKey, { icon, title, subtitle })
        return () => write(pageKey, null)
    }, [scope, icon, title, subtitle])
}

// The override wins field by field; an undefined field keeps the default.
export function resolvePageHeader(defaults: PageHeader, override: PageHeaderOverride | null): PageHeader {
    return {
        icon: override?.icon ?? defaults.icon,
        title: override?.title ?? defaults.title,
        subtitle: override?.subtitle ?? defaults.subtitle,
    }
}
