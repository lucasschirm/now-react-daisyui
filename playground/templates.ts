import type { ComponentType } from 'react'
import { LayoutDashboard } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DashboardPage from './pages/samples/dashboard/DashboardPage'

// The Templates section: the showcase's sample pages, in the order of src/client/categories/sample-pages.ts. Each Page is
// a verbatim copy under pages/samples/<page>/, registered in mirrors.json. See "Templates" in docs/playground.md.

export type PlaygroundTemplate = {
    slug: string
    name: string
    icon: LucideIcon
    subtitle?: string
    Page: ComponentType
}

export const templates: PlaygroundTemplate[] = [
    { slug: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, subtitle: 'Incidents assigned to your groups', Page: DashboardPage },
]
