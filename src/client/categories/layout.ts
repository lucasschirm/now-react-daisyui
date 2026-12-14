import type { ComponentEntry } from '../registry'
import { BellDot, Combine, Flag, Layers, PanelBottom, PanelLeft, SeparatorHorizontal, Shapes } from 'lucide-react'
import DividerPage from '../pages/components/DividerPage'
import DrawerPage from '../pages/components/DrawerPage'
import FooterPage from '../pages/components/FooterPage'
import HeroPage from '../pages/components/HeroPage'
import IndicatorPage from '../pages/components/IndicatorPage'
import JoinPage from '../pages/components/JoinPage'
import MaskPage from '../pages/components/MaskPage'
import StackPage from '../pages/components/StackPage'

// Layout component pages (Task 11). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Layout', icon: <LucideIcon>, Page: <Name>Page }
export const layout: ComponentEntry[] = [
    { slug: 'divider', name: 'Divider', category: 'Layout', icon: SeparatorHorizontal, Page: DividerPage },
    { slug: 'drawer', name: 'Drawer', category: 'Layout', icon: PanelLeft, Page: DrawerPage },
    { slug: 'footer', name: 'Footer', category: 'Layout', icon: PanelBottom, Page: FooterPage },
    { slug: 'hero', name: 'Hero', category: 'Layout', icon: Flag, Page: HeroPage },
    { slug: 'indicator', name: 'Indicator', category: 'Layout', icon: BellDot, Page: IndicatorPage },
    { slug: 'join', name: 'Join', category: 'Layout', icon: Combine, Page: JoinPage },
    { slug: 'mask', name: 'Mask', category: 'Layout', icon: Shapes, Page: MaskPage },
    { slug: 'stack', name: 'Stack', category: 'Layout', icon: Layers, Page: StackPage },
]
