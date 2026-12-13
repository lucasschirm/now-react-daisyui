import type { ComponentEntry } from '../registry'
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
// { slug: '<slug>', name: '<Name>', category: 'Data display', Page: <Name>Page }
export const dataDisplay2: ComponentEntry[] = [
    { slug: 'hover-3d', name: 'Hover 3D', category: 'Data display', Page: Hover3dPage },
    { slug: 'hover-gallery', name: 'Hover Gallery', category: 'Data display', Page: HoverGalleryPage },
    { slug: 'kbd', name: 'Kbd', category: 'Data display', Page: KbdPage },
    { slug: 'list', name: 'List', category: 'Data display', Page: ListPage },
    { slug: 'stat', name: 'Stat', category: 'Data display', Page: StatPage },
    { slug: 'status', name: 'Status', category: 'Data display', Page: StatusPage },
    { slug: 'table', name: 'Table', category: 'Data display', Page: TablePage },
    { slug: 'text-rotate', name: 'Text Rotate', category: 'Data display', Page: TextRotatePage },
    { slug: 'aura', name: 'Aura', category: 'Data display', Page: AuraPage },
    { slug: 'timeline', name: 'Timeline', category: 'Data display', Page: TimelinePage },
]
