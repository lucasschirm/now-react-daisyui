import type { ComponentType } from 'react'

// The single source for the sidebar, the home page cards and the router.
// To add a component page: create src/client/pages/components/<Name>Page.tsx and add one entry to `components`.
export type Category = 'Actions' | 'Data display' | 'Navigation' | 'Feedback' | 'Data input' | 'Layout' | 'Mockup'

export const categories: Category[] = [
    'Actions',
    'Data display',
    'Navigation',
    'Feedback',
    'Data input',
    'Layout',
    'Mockup',
]

export type ComponentEntry = {
    slug: string
    name: string
    category: Category
    Page: ComponentType
}

export const components: ComponentEntry[] = []
