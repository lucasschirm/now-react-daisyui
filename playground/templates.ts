import type { ComponentType } from 'react'
import { LayoutDashboard, ListFilter } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DashboardPage from './pages/samples/dashboard/DashboardPage'
import DataTableViewPage from './pages/samples/data-table-view/DataTableViewPage'

// The Templates section: the showcase's sample pages, in the order of src/client/categories/sample-pages.ts. Each Page is
// a verbatim copy under pages/samples/<page>/, registered in mirrors.json. See "Templates" in docs/playground.md.

export type PlaygroundTemplate = {
    slug: string
    name: string
    icon: LucideIcon
    subtitle?: string
    // The page fills the height of the card instead of the card scrolling (the showcase's sample-pages.ts `fill`).
    fill?: boolean
    Page: ComponentType
}

export const templates: PlaygroundTemplate[] = [
    { slug: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, subtitle: 'Incidents assigned to your groups', Page: DashboardPage },
    { slug: 'data-table-view', name: 'Data Table View', icon: ListFilter, subtitle: 'Every incident in one full-height table', fill: true, Page: DataTableViewPage },
]
