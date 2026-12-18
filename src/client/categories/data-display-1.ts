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
// { slug: '<slug>', name: '<Name>', category: 'Data display', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const dataDisplay1: ComponentEntry[] = [
    { slug: 'accordion', name: 'Accordion', category: 'Data display', icon: ListCollapse, subtitle: 'Collapse items where one is open at a time', Page: AccordionPage },
    { slug: 'avatar', name: 'Avatar', category: 'Data display', icon: CircleUser, subtitle: 'A picture or initials that represent a user', Page: AvatarPage },
    { slug: 'badge', name: 'Badge', category: 'Data display', icon: BadgeCheck, subtitle: 'A small label for a status, count or category', Page: BadgePage },
    { slug: 'card', name: 'Card', category: 'Data display', icon: CreditCard, subtitle: 'A container for a related group of content', Page: CardPage },
    { slug: 'carousel', name: 'Carousel', category: 'Data display', icon: GalleryHorizontal, subtitle: 'A horizontal scroll area for a row of items', Page: CarouselPage },
    { slug: 'chat-bubble', name: 'Chat bubble', category: 'Data display', icon: MessageSquare, subtitle: 'A message in a conversation', Page: ChatBubblePage },
    { slug: 'collapse', name: 'Collapse', category: 'Data display', icon: ChevronsDownUp, subtitle: 'A panel that shows or hides its content', Page: CollapsePage },
    { slug: 'countdown', name: 'Countdown', category: 'Data display', icon: Timer, subtitle: 'A number that changes, such as time left', Page: CountdownPage },
    { slug: 'diff', name: 'Diff', category: 'Data display', icon: GitCompare, subtitle: 'A before and after comparison', Page: DiffPage },
]
