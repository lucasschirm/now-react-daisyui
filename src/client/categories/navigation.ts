import type { ComponentEntry } from '../registry'
import { ChevronsRight, Dock, Ellipsis, Footprints, LayoutGrid, Link, Menu, PanelTop, PanelsTopLeft } from 'lucide-react'
import BreadcrumbsPage from '../pages/components/BreadcrumbsPage'
import DockPage from '../pages/components/DockPage'
import LinkPage from '../pages/components/LinkPage'
import MegaMenuPage from '../pages/components/MegaMenuPage'
import MenuPage from '../pages/components/MenuPage'
import NavbarPage from '../pages/components/NavbarPage'
import PaginationPage from '../pages/components/PaginationPage'
import StepsPage from '../pages/components/StepsPage'
import TabsPage from '../pages/components/TabsPage'

// Navigation component pages (Task 8). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Navigation', icon: <LucideIcon>, Page: <Name>Page }
export const navigation: ComponentEntry[] = [
    { slug: 'breadcrumbs', name: 'Breadcrumbs', category: 'Navigation', icon: ChevronsRight, Page: BreadcrumbsPage },
    { slug: 'dock', name: 'Dock', category: 'Navigation', icon: Dock, Page: DockPage },
    { slug: 'link', name: 'Link', category: 'Navigation', icon: Link, Page: LinkPage },
    { slug: 'menu', name: 'Menu', category: 'Navigation', icon: Menu, Page: MenuPage },
    { slug: 'navbar', name: 'Navbar', category: 'Navigation', icon: PanelTop, Page: NavbarPage },
    { slug: 'pagination', name: 'Pagination', category: 'Navigation', icon: Ellipsis, Page: PaginationPage },
    { slug: 'steps', name: 'Steps', category: 'Navigation', icon: Footprints, Page: StepsPage },
    { slug: 'tabs', name: 'Tabs', category: 'Navigation', icon: PanelsTopLeft, Page: TabsPage },
    { slug: 'megamenu', name: 'Mega Menu', category: 'Navigation', icon: LayoutGrid, Page: MegaMenuPage },
]
