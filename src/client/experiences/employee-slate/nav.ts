import type { SlateIconName } from './icons'

// The sections of the Employee Slate rail, in order. The ids are the `section` query values.
export type SlateSection = 'home' | 'canvas' | 'inbox' | 'orgchart'

export const SLATE_SECTIONS: ReadonlyArray<{ id: SlateSection; label: string; icon: SlateIconName }> = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'canvas', label: 'Canvas', icon: 'canvas' },
    { id: 'inbox', label: 'Tasks and requests', icon: 'inbox' },
    { id: 'orgchart', label: 'Org chart', icon: 'orgchart' },
]

// Trays open beside the rail. Chat history and Notifications are the only two.
export type SlateTrayId = 'chat' | 'notifications'

// An unknown or missing section shows Home.
export function parseSection(value: string | null): SlateSection {
    const match = SLATE_SECTIONS.find((section) => section.id === value)
    return match ? match.id : 'home'
}
