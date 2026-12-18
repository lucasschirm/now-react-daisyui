import type { ComponentEntry } from '../registry'
import { Code, Globe, Monitor, Smartphone } from 'lucide-react'
import MockupBrowserPage from '../pages/components/MockupBrowserPage'
import MockupCodePage from '../pages/components/MockupCodePage'
import MockupPhonePage from '../pages/components/MockupPhonePage'
import MockupWindowPage from '../pages/components/MockupWindowPage'

// Mockup component pages (Task 12). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Mockup', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const mockup: ComponentEntry[] = [
    { slug: 'mockup-browser', name: 'Mockup Browser', category: 'Mockup', icon: Globe, subtitle: 'A browser window frame', Page: MockupBrowserPage },
    { slug: 'mockup-code', name: 'Mockup Code', category: 'Mockup', icon: Code, subtitle: 'A dark frame for code', Page: MockupCodePage },
    { slug: 'mockup-phone', name: 'Mockup Phone', category: 'Mockup', icon: Smartphone, subtitle: 'A phone frame with a camera notch', Page: MockupPhonePage },
    { slug: 'mockup-window', name: 'Mockup Window', category: 'Mockup', icon: Monitor, subtitle: 'A desktop window frame', Page: MockupWindowPage },
]
