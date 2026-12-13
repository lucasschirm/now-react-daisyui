import type { ComponentEntry } from '../registry'
import AlertPage from '../pages/components/AlertPage'
import LoadingPage from '../pages/components/LoadingPage'
import ProgressPage from '../pages/components/ProgressPage'
import RadialProgressPage from '../pages/components/RadialProgressPage'
import SkeletonPage from '../pages/components/SkeletonPage'
import ToastPage from '../pages/components/ToastPage'
import TooltipPage from '../pages/components/TooltipPage'

// Feedback component pages (Task 9). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Feedback', Page: <Name>Page }
export const feedback: ComponentEntry[] = [
    { slug: 'alert', name: 'Alert', category: 'Feedback', Page: AlertPage },
    { slug: 'loading', name: 'Loading', category: 'Feedback', Page: LoadingPage },
    { slug: 'progress', name: 'Progress', category: 'Feedback', Page: ProgressPage },
    { slug: 'radial-progress', name: 'Radial progress', category: 'Feedback', Page: RadialProgressPage },
    { slug: 'skeleton', name: 'Skeleton', category: 'Feedback', Page: SkeletonPage },
    { slug: 'toast', name: 'Toast', category: 'Feedback', Page: ToastPage },
    { slug: 'tooltip', name: 'Tooltip', category: 'Feedback', Page: TooltipPage },
]
