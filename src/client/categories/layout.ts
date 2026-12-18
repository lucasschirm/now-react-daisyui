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
// { slug: '<slug>', name: '<Name>', category: 'Layout', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const layout: ComponentEntry[] = [
    { slug: 'divider', name: 'Divider', category: 'Layout', icon: SeparatorHorizontal, subtitle: 'A rule that separates content', Page: DividerPage },
    { slug: 'drawer', name: 'Drawer', category: 'Layout', icon: PanelLeft, subtitle: 'A sidebar that slides in beside the content', Page: DrawerPage },
    { slug: 'footer', name: 'Footer', category: 'Layout', icon: PanelBottom, subtitle: 'A site footer with column groups of links', Page: FooterPage },
    { slug: 'hero', name: 'Hero', category: 'Layout', icon: Flag, subtitle: 'A large banner that centers its content', Page: HeroPage },
    { slug: 'indicator', name: 'Indicator', category: 'Layout', icon: BellDot, subtitle: 'A badge or dot pinned to another element', Page: IndicatorPage },
    { slug: 'join', name: 'Join', category: 'Layout', icon: Combine, subtitle: 'Groups controls into one connected control', Page: JoinPage },
    { slug: 'mask', name: 'Mask', category: 'Layout', icon: Shapes, subtitle: 'Clips an element to a shape', Page: MaskPage },
    { slug: 'stack', name: 'Stack', category: 'Layout', icon: Layers, subtitle: 'Puts elements on top of each other', Page: StackPage },
]
