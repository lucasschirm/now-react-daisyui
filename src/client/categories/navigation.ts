import type { ComponentEntry } from '../registry'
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
// { slug: '<slug>', name: '<Name>', category: 'Navigation', Page: <Name>Page }
export const navigation: ComponentEntry[] = [
    { slug: 'breadcrumbs', name: 'Breadcrumbs', category: 'Navigation', Page: BreadcrumbsPage },
    { slug: 'dock', name: 'Dock', category: 'Navigation', Page: DockPage },
    { slug: 'link', name: 'Link', category: 'Navigation', Page: LinkPage },
    { slug: 'menu', name: 'Menu', category: 'Navigation', Page: MenuPage },
    { slug: 'navbar', name: 'Navbar', category: 'Navigation', Page: NavbarPage },
    { slug: 'pagination', name: 'Pagination', category: 'Navigation', Page: PaginationPage },
    { slug: 'steps', name: 'Steps', category: 'Navigation', Page: StepsPage },
    { slug: 'tabs', name: 'Tabs', category: 'Navigation', Page: TabsPage },
    { slug: 'megamenu', name: 'Mega Menu', category: 'Navigation', Page: MegaMenuPage },
]
