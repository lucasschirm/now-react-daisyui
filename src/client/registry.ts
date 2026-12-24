import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import { actions } from './categories/actions'
import { dataDisplay1 } from './categories/data-display-1'
import { dataDisplay2 } from './categories/data-display-2'
import { navigation } from './categories/navigation'
import { feedback } from './categories/feedback'
import { dataInput } from './categories/data-input'
import { layout } from './categories/layout'
import { mockup } from './categories/mockup'
import { samplePages } from './categories/sample-pages'

// The single source for the sidebar, the home page cards and the router.
// To add a component page: create src/client/pages/components/<Name>Page.tsx and add one entry to its category file in ./categories.
export type Category = 'Actions' | 'Data display' | 'Navigation' | 'Feedback' | 'Data input' | 'Layout' | 'Mockup' | 'Sample Pages'

export const categories: Category[] = [
    'Actions',
    'Data display',
    'Navigation',
    'Feedback',
    'Data input',
    'Layout',
    'Mockup',
    'Sample Pages',
]

export type ComponentEntry = {
    slug: string
    name: string
    category: Category
    // A Lucide icon (named import from lucide-react). It is shown in the rail, the phone menu and the home page cards.
    icon: LucideIcon
    // A short phrase shown under the title in the shell's header strip. The page can replace it with usePageHeader.
    subtitle?: string
    // The page fills the height of the card, and its table or content scrolls inside it, instead of the card scrolling.
    fill?: boolean
    Page: ComponentType
}

// Each category's entries live in their own file under ./categories, so pages can be added per category
// without touching this file. The order here is the sidebar and home page order within a category.
export const components: ComponentEntry[] = [
    ...actions,
    ...dataDisplay1,
    ...dataDisplay2,
    ...navigation,
    ...feedback,
    ...dataInput,
    ...layout,
    ...mockup,
    ...samplePages,
]
