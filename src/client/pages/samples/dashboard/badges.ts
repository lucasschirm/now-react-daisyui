// The badge and status-dot classes for priority and state. Shared by the table and the record drawer.

import type { IncidentState, Priority } from './incidents'

export const PRIORITY_BADGE: Record<Priority, string> = {
    1: 'badge badge-error',
    2: 'badge badge-warning',
    3: 'badge badge-info',
    4: 'badge badge-neutral badge-soft',
}

export const STATUS_DOT: Record<IncidentState, string> = {
    New: 'status status-info',
    'In progress': 'status status-warning',
    'On hold': 'status status-neutral',
    Resolved: 'status status-success',
}
