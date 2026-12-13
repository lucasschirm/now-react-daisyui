import type { ComponentEntry } from '../registry'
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
// { slug: '<slug>', name: '<Name>', category: 'Data display', Page: <Name>Page }
export const dataDisplay1: ComponentEntry[] = [
    { slug: 'accordion', name: 'Accordion', category: 'Data display', Page: AccordionPage },
    { slug: 'avatar', name: 'Avatar', category: 'Data display', Page: AvatarPage },
    { slug: 'badge', name: 'Badge', category: 'Data display', Page: BadgePage },
    { slug: 'card', name: 'Card', category: 'Data display', Page: CardPage },
    { slug: 'carousel', name: 'Carousel', category: 'Data display', Page: CarouselPage },
    { slug: 'chat-bubble', name: 'Chat bubble', category: 'Data display', Page: ChatBubblePage },
    { slug: 'collapse', name: 'Collapse', category: 'Data display', Page: CollapsePage },
    { slug: 'countdown', name: 'Countdown', category: 'Data display', Page: CountdownPage },
    { slug: 'diff', name: 'Diff', category: 'Data display', Page: DiffPage },
]
