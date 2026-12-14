import type { ComponentEntry } from '../registry'
import { Activity, Box, Images, Keyboard, List, Milestone, Sparkles, Table, TrendingUp, Type } from 'lucide-react'
import AuraPage from '../pages/components/AuraPage'
import Hover3dPage from '../pages/components/Hover3dPage'
import HoverGalleryPage from '../pages/components/HoverGalleryPage'
import KbdPage from '../pages/components/KbdPage'
import ListPage from '../pages/components/ListPage'
import StatPage from '../pages/components/StatPage'
import StatusPage from '../pages/components/StatusPage'
import TablePage from '../pages/components/TablePage'
import TextRotatePage from '../pages/components/TextRotatePage'
import TimelinePage from '../pages/components/TimelinePage'

// Data display component pages (Task 7). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Data display', icon: <LucideIcon>, Page: <Name>Page }
export const dataDisplay2: ComponentEntry[] = [
    { slug: 'hover-3d', name: 'Hover 3D', category: 'Data display', icon: Box, Page: Hover3dPage },
    { slug: 'hover-gallery', name: 'Hover Gallery', category: 'Data display', icon: Images, Page: HoverGalleryPage },
    { slug: 'kbd', name: 'Kbd', category: 'Data display', icon: Keyboard, Page: KbdPage },
    { slug: 'list', name: 'List', category: 'Data display', icon: List, Page: ListPage },
    { slug: 'stat', name: 'Stat', category: 'Data display', icon: TrendingUp, Page: StatPage },
    { slug: 'status', name: 'Status', category: 'Data display', icon: Activity, Page: StatusPage },
    { slug: 'table', name: 'Table', category: 'Data display', icon: Table, Page: TablePage },
    { slug: 'text-rotate', name: 'Text Rotate', category: 'Data display', icon: Type, Page: TextRotatePage },
    { slug: 'aura', name: 'Aura', category: 'Data display', icon: Sparkles, Page: AuraPage },
    { slug: 'timeline', name: 'Timeline', category: 'Data display', icon: Milestone, Page: TimelinePage },
]
