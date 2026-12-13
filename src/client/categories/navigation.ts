import type { ComponentEntry } from '../registry'
import BreadcrumbsPage from '../pages/components/BreadcrumbsPage'
import DockPage from '../pages/components/DockPage'
import LinkPage from '../pages/components/LinkPage'
import MenuPage from '../pages/components/MenuPage'
import NavbarPage from '../pages/components/NavbarPage'
import StepsPage from '../pages/components/StepsPage'
import TabsPage from '../pages/components/TabsPage'

// Navigation component pages (Task 8). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Navigation', Page: <Name>Page }
// Pagination is not listed: daisyUI 5.8.3 has no pagination component.
export const navigation: ComponentEntry[] = [
    { slug: 'breadcrumbs', name: 'Breadcrumbs', category: 'Navigation', Page: BreadcrumbsPage },
    { slug: 'dock', name: 'Dock', category: 'Navigation', Page: DockPage },
    { slug: 'link', name: 'Link', category: 'Navigation', Page: LinkPage },
    { slug: 'menu', name: 'Menu', category: 'Navigation', Page: MenuPage },
    { slug: 'navbar', name: 'Navbar', category: 'Navigation', Page: NavbarPage },
    { slug: 'steps', name: 'Steps', category: 'Navigation', Page: StepsPage },
    { slug: 'tabs', name: 'Tabs', category: 'Navigation', Page: TabsPage },
]
