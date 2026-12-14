import type { ComponentEntry } from '../registry'
import { BatteryMedium, BellRing, CircleHelp, Gauge, LoaderCircle, SquareDashed, TriangleAlert } from 'lucide-react'
import AlertPage from '../pages/components/AlertPage'
import LoadingPage from '../pages/components/LoadingPage'
import ProgressPage from '../pages/components/ProgressPage'
import RadialProgressPage from '../pages/components/RadialProgressPage'
import SkeletonPage from '../pages/components/SkeletonPage'
import ToastPage from '../pages/components/ToastPage'
import TooltipPage from '../pages/components/TooltipPage'

// Feedback component pages (Task 9). Add one entry per page:
// { slug: '<slug>', name: '<Name>', category: 'Feedback', icon: <LucideIcon>, Page: <Name>Page }
export const feedback: ComponentEntry[] = [
    { slug: 'alert', name: 'Alert', category: 'Feedback', icon: TriangleAlert, Page: AlertPage },
    { slug: 'loading', name: 'Loading', category: 'Feedback', icon: LoaderCircle, Page: LoadingPage },
    { slug: 'progress', name: 'Progress', category: 'Feedback', icon: BatteryMedium, Page: ProgressPage },
    { slug: 'radial-progress', name: 'Radial progress', category: 'Feedback', icon: Gauge, Page: RadialProgressPage },
    { slug: 'skeleton', name: 'Skeleton', category: 'Feedback', icon: SquareDashed, Page: SkeletonPage },
    { slug: 'toast', name: 'Toast', category: 'Feedback', icon: BellRing, Page: ToastPage },
    { slug: 'tooltip', name: 'Tooltip', category: 'Feedback', icon: CircleHelp, Page: TooltipPage },
]
