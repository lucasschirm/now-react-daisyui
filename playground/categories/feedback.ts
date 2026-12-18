import alert from '../components/alert'
import loading from '../components/loading'
import progress from '../components/progress'
import radialProgress from '../components/radial-progress'
import skeleton from '../components/skeleton'
import toast from '../components/toast'
import tooltip from '../components/tooltip'
import type { PlaygroundComponent } from '../registry'

export const feedback: PlaygroundComponent[] = [alert, loading, progress, radialProgress, skeleton, toast, tooltip]
