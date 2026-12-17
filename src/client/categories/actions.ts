import type { ComponentEntry } from '../registry'
import { AppWindow, ArrowLeftRight, CirclePlus, MousePointerClick, Palette, SquareChevronDown } from 'lucide-react'
import ButtonPage from '../pages/components/ButtonPage'
import DropdownPage from '../pages/components/DropdownPage'
import FabPage from '../pages/components/FabPage'
import ModalPage from '../pages/components/ModalPage'
import SwapPage from '../pages/components/SwapPage'
import ThemeControllerPage from '../pages/components/ThemeControllerPage'

// Actions component pages (Task 5). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Actions', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const actions: ComponentEntry[] = [
    { slug: 'button', name: 'Button', category: 'Actions', icon: MousePointerClick, subtitle: 'A button in a color, style, size or shape', Page: ButtonPage },
    { slug: 'dropdown', name: 'Dropdown', category: 'Actions', icon: SquareChevronDown, subtitle: 'A menu that opens from a trigger', Page: DropdownPage },
    { slug: 'fab', name: 'FAB / Speed Dial', category: 'Actions', icon: CirclePlus, subtitle: 'A floating action button that can expand into a speed dial', Page: FabPage },
    { slug: 'modal', name: 'Modal', category: 'Actions', icon: AppWindow, subtitle: 'A dialog on top of the page', Page: ModalPage },
    { slug: 'swap', name: 'Swap', category: 'Actions', icon: ArrowLeftRight, subtitle: 'Two elements that toggle between on and off', Page: SwapPage },
    { slug: 'theme-controller', name: 'Theme Controller', category: 'Actions', icon: Palette, subtitle: 'An input that selects a theme', Page: ThemeControllerPage },
]
