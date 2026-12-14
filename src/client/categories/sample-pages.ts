import type { ComponentEntry } from '../registry'
import { LayoutDashboard } from 'lucide-react'
import DashboardPage from '../pages/samples/dashboard/DashboardPage'

// Sample pages: whole screens built from several components, not one daisyUI component. Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Sample Pages', icon: <LucideIcon>, Page: <Name>Page }
export const samplePages: ComponentEntry[] = [
    { slug: 'dashboard', name: 'Dashboard', category: 'Sample Pages', icon: LayoutDashboard, Page: DashboardPage },
]
