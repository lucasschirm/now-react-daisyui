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
// { slug: '<slug>', name: '<Name>', category: 'Navigation', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const navigation: ComponentEntry[] = [
    { slug: 'breadcrumbs', name: 'Breadcrumbs', category: 'Navigation', icon: ChevronsRight, subtitle: 'Where the current page sits in a hierarchy', Page: BreadcrumbsPage },
    { slug: 'dock', name: 'Dock', category: 'Navigation', icon: Dock, subtitle: 'A bar of icon buttons', Page: DockPage },
    { slug: 'link', name: 'Link', category: 'Navigation', icon: Link, subtitle: 'A text element styled as a link', Page: LinkPage },
    { slug: 'menu', name: 'Menu', category: 'Navigation', icon: Menu, subtitle: 'A vertical or horizontal list of links and buttons', Page: MenuPage },
    { slug: 'navbar', name: 'Navbar', category: 'Navigation', icon: PanelTop, subtitle: 'A top bar with a start, center and end section', Page: NavbarPage },
    { slug: 'pagination', name: 'Pagination', category: 'Navigation', icon: Ellipsis, subtitle: 'Move between pages of results', Page: PaginationPage },
    { slug: 'steps', name: 'Steps', category: 'Navigation', icon: Footprints, subtitle: 'Progress through a sequence', Page: StepsPage },
    { slug: 'tabs', name: 'Tabs', category: 'Navigation', icon: PanelsTopLeft, subtitle: 'Switch between panels of content', Page: TabsPage },
    { slug: 'megamenu', name: 'Mega Menu', category: 'Navigation', icon: LayoutGrid, subtitle: 'A menu whose items open a larger panel of links', Page: MegaMenuPage },
]
