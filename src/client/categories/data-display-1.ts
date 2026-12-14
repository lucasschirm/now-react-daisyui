import type { ComponentEntry } from '../registry'
import { BadgeCheck, ChevronsDownUp, CircleUser, CreditCard, GalleryHorizontal, GitCompare, ListCollapse, MessageSquare, Timer } from 'lucide-react'
import AccordionPage from '../pages/components/AccordionPage'
import AvatarPage from '../pages/components/AvatarPage'
import BadgePage from '../pages/components/BadgePage'
import CardPage from '../pages/components/CardPage'
import CarouselPage from '../pages/components/CarouselPage'
import ChatBubblePage from '../pages/components/ChatBubblePage'
import CollapsePage from '../pages/components/CollapsePage'
import CountdownPage from '../pages/components/CountdownPage'
import DiffPage from '../pages/components/DiffPage'

// Data display component pages (Task 6). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Data display', icon: <LucideIcon>, Page: <Name>Page }
export const dataDisplay1: ComponentEntry[] = [
    { slug: 'accordion', name: 'Accordion', category: 'Data display', icon: ListCollapse, Page: AccordionPage },
    { slug: 'avatar', name: 'Avatar', category: 'Data display', icon: CircleUser, Page: AvatarPage },
    { slug: 'badge', name: 'Badge', category: 'Data display', icon: BadgeCheck, Page: BadgePage },
    { slug: 'card', name: 'Card', category: 'Data display', icon: CreditCard, Page: CardPage },
    { slug: 'carousel', name: 'Carousel', category: 'Data display', icon: GalleryHorizontal, Page: CarouselPage },
    { slug: 'chat-bubble', name: 'Chat bubble', category: 'Data display', icon: MessageSquare, Page: ChatBubblePage },
    { slug: 'collapse', name: 'Collapse', category: 'Data display', icon: ChevronsDownUp, Page: CollapsePage },
    { slug: 'countdown', name: 'Countdown', category: 'Data display', icon: Timer, Page: CountdownPage },
    { slug: 'diff', name: 'Diff', category: 'Data display', icon: GitCompare, Page: DiffPage },
]
