import type { ComponentEntry } from '../registry'
import ButtonPage from '../pages/components/ButtonPage'
import DropdownPage from '../pages/components/DropdownPage'
import FabPage from '../pages/components/FabPage'
import ModalPage from '../pages/components/ModalPage'
import SwapPage from '../pages/components/SwapPage'
import ThemeControllerPage from '../pages/components/ThemeControllerPage'

// Actions component pages (Task 5). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Actions', Page: <Name>Page }
export const actions: ComponentEntry[] = [
    { slug: 'button', name: 'Button', category: 'Actions', Page: ButtonPage },
    { slug: 'dropdown', name: 'Dropdown', category: 'Actions', Page: DropdownPage },
    { slug: 'fab', name: 'FAB / Speed Dial', category: 'Actions', Page: FabPage },
    { slug: 'modal', name: 'Modal', category: 'Actions', Page: ModalPage },
    { slug: 'swap', name: 'Swap', category: 'Actions', Page: SwapPage },
    { slug: 'theme-controller', name: 'Theme Controller', category: 'Actions', Page: ThemeControllerPage },
]
