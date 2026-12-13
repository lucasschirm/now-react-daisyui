import type { ComponentEntry } from '../registry'
import MockupBrowserPage from '../pages/components/MockupBrowserPage'
import MockupCodePage from '../pages/components/MockupCodePage'
import MockupPhonePage from '../pages/components/MockupPhonePage'
import MockupWindowPage from '../pages/components/MockupWindowPage'

// Mockup component pages (Task 12). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Mockup', Page: <Name>Page }
export const mockup: ComponentEntry[] = [
    { slug: 'mockup-browser', name: 'Mockup Browser', category: 'Mockup', Page: MockupBrowserPage },
    { slug: 'mockup-code', name: 'Mockup Code', category: 'Mockup', Page: MockupCodePage },
    { slug: 'mockup-phone', name: 'Mockup Phone', category: 'Mockup', Page: MockupPhonePage },
    { slug: 'mockup-window', name: 'Mockup Window', category: 'Mockup', Page: MockupWindowPage },
]
