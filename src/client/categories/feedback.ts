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
// { slug: '<slug>', name: '<Name>', category: 'Feedback', icon: <LucideIcon>, subtitle: '<short phrase>', Page: <Name>Page }
export const feedback: ComponentEntry[] = [
    { slug: 'alert', name: 'Alert', category: 'Feedback', icon: TriangleAlert, subtitle: 'A short message that tells the user something important', Page: AlertPage },
    { slug: 'loading', name: 'Loading', category: 'Feedback', icon: LoaderCircle, subtitle: 'An animated indicator that work is in progress', Page: LoadingPage },
    { slug: 'progress', name: 'Progress', category: 'Feedback', icon: BatteryMedium, subtitle: 'A bar that shows how far a task has got', Page: ProgressPage },
    { slug: 'radial-progress', name: 'Radial progress', category: 'Feedback', icon: Gauge, subtitle: 'A circular progress indicator', Page: RadialProgressPage },
    { slug: 'skeleton', name: 'Skeleton', category: 'Feedback', icon: SquareDashed, subtitle: 'A placeholder shaped like the content that will load', Page: SkeletonPage },
    { slug: 'toast', name: 'Toast', category: 'Feedback', icon: BellRing, subtitle: 'A short message that goes away by itself', Page: ToastPage },
    { slug: 'tooltip', name: 'Tooltip', category: 'Feedback', icon: CircleHelp, subtitle: 'A short hint on hover or keyboard focus', Page: TooltipPage },
]
