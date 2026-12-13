import type { ComponentEntry } from '../registry'
import DividerPage from '../pages/components/DividerPage'
import DrawerPage from '../pages/components/DrawerPage'
import FooterPage from '../pages/components/FooterPage'
import HeroPage from '../pages/components/HeroPage'
import IndicatorPage from '../pages/components/IndicatorPage'
import JoinPage from '../pages/components/JoinPage'
import MaskPage from '../pages/components/MaskPage'
import StackPage from '../pages/components/StackPage'

// Layout component pages (Task 11). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Layout', Page: <Name>Page }
export const layout: ComponentEntry[] = [
    { slug: 'divider', name: 'Divider', category: 'Layout', Page: DividerPage },
    { slug: 'drawer', name: 'Drawer', category: 'Layout', Page: DrawerPage },
    { slug: 'footer', name: 'Footer', category: 'Layout', Page: FooterPage },
    { slug: 'hero', name: 'Hero', category: 'Layout', Page: HeroPage },
    { slug: 'indicator', name: 'Indicator', category: 'Layout', Page: IndicatorPage },
    { slug: 'join', name: 'Join', category: 'Layout', Page: JoinPage },
    { slug: 'mask', name: 'Mask', category: 'Layout', Page: MaskPage },
    { slug: 'stack', name: 'Stack', category: 'Layout', Page: StackPage },
]
