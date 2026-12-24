import type { ComponentEntry } from '../registry'
import { Activity, Box, Images, Keyboard, List, Milestone, Sparkles, Table, TableProperties, TrendingUp, Type } from 'lucide-react'
import AuraPage from '../pages/components/AuraPage'
import Hover3dPage from '../pages/components/Hover3dPage'
import HoverGalleryPage from '../pages/components/HoverGalleryPage'
import KbdPage from '../pages/components/KbdPage'
import ListPage from '../pages/components/ListPage'
import StatPage from '../pages/components/StatPage'
import StatusPage from '../pages/components/StatusPage'
import DataTablePage from '../pages/components/DataTablePage'
import TablePage from '../pages/components/TablePage'
import TextRotatePage from '../pages/components/TextRotatePage'
import TimelinePage from '../pages/components/TimelinePage'

// Data display component pages (Task 7). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Data display', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const dataDisplay2: ComponentEntry[] = [
    { slug: 'hover-3d', name: 'Hover 3D', category: 'Data display', icon: Box, subtitle: 'A card that tilts toward the mouse', Page: Hover3dPage },
    { slug: 'hover-gallery', name: 'Hover Gallery', category: 'Data display', icon: Images, subtitle: 'A strip of items that opens on hover', Page: HoverGalleryPage },
    { slug: 'kbd', name: 'Kbd', category: 'Data display', icon: Keyboard, subtitle: 'A keyboard key, shown as a small raised box', Page: KbdPage },
    { slug: 'list', name: 'List', category: 'Data display', icon: List, subtitle: 'A vertical list of rows', Page: ListPage },
    { slug: 'stat', name: 'Stat', category: 'Data display', icon: TrendingUp, subtitle: 'A number with a title and a description', Page: StatPage },
    { slug: 'status', name: 'Status', category: 'Data display', icon: Activity, subtitle: 'A small dot that shows a status', Page: StatusPage },
    { slug: 'table', name: 'Table', category: 'Data display', icon: Table, subtitle: 'Rows and columns of data', Page: TablePage },
    { slug: 'data-table', name: 'Data Table', category: 'Data display', icon: TableProperties, subtitle: 'A table with pagination, a fixed header and full height', Page: DataTablePage },
    { slug: 'text-rotate', name: 'Text Rotate', category: 'Data display', icon: Type, subtitle: 'Words that rotate in place', Page: TextRotatePage },
    { slug: 'aura', name: 'Aura', category: 'Data display', icon: Sparkles, subtitle: 'An animated glowing border around an element', Page: AuraPage },
    { slug: 'timeline', name: 'Timeline', category: 'Data display', icon: Milestone, subtitle: 'A list of events in order, joined by a line', Page: TimelinePage },
]
