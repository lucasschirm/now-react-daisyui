import type { ComponentType } from 'react'
import { withAbout } from './about'
import { actions } from './categories/actions'
import { dataDisplay1 } from './categories/data-display-1'
import { dataDisplay2 } from './categories/data-display-2'
import { navigation } from './categories/navigation'
import { feedback } from './categories/feedback'
import { dataInput1 } from './categories/data-input-1'
import { dataInput2 } from './categories/data-input-2'
import { layout } from './categories/layout'
import { mockup } from './categories/mockup'

// The playground's component list. Each category file holds the components of one showcase category, and this file
// combines them in showcase order and adds each one's "About the <name>" variation (about.tsx). Add a component to its
// category file, not here.

export type PlaygroundCategory = 'Actions' | 'Data display' | 'Navigation' | 'Feedback' | 'Data input' | 'Layout' | 'Mockup'

// extra: true marks a variation the showcase page does not have (an edge case added for the playground).
export type Variation = {
    slug: string
    name: string
    description?: string
    extra?: true
    Render: ComponentType
}

export type PlaygroundComponent = {
    slug: string
    name: string
    category: PlaygroundCategory
    summary: string
    docsUrl: string
    variations: Variation[]
}

export const categories: PlaygroundCategory[] = [
    'Actions',
    'Data display',
    'Navigation',
    'Feedback',
    'Data input',
    'Layout',
    'Mockup',
]

export const components: PlaygroundComponent[] = [
    ...actions,
    ...dataDisplay1,
    ...dataDisplay2,
    ...navigation,
    ...feedback,
    ...dataInput1,
    ...dataInput2,
    ...layout,
    ...mockup,
].map(withAbout)
