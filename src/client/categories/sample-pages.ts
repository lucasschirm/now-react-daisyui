import type { ComponentEntry } from '../registry'
import { LayoutDashboard, ListFilter } from 'lucide-react'
import DashboardPage from '../pages/samples/dashboard/DashboardPage'
import DataTableViewPage from '../pages/samples/data-table-view/DataTableViewPage'

// Sample pages: whole screens built from several components, not one daisyUI component. Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Sample Pages', icon: <LucideIcon>, subtitle: '<short phrase>', fill?: true, Page: <Name>Page }
export const samplePages: ComponentEntry[] = [
    { slug: 'dashboard', name: 'Dashboard', category: 'Sample Pages', icon: LayoutDashboard, subtitle: 'Incidents assigned to your groups', Page: DashboardPage },
    { slug: 'data-table-view', name: 'Data Table View', category: 'Sample Pages', icon: ListFilter, subtitle: 'Every incident in one full-height table', fill: true, Page: DataTableViewPage },
]
