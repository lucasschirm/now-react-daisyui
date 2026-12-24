// Sample data and the pure rules of the Dashboard page: filtering, sorting, score cards and help copy. No React here.

export type IncidentState = 'New' | 'In progress' | 'On hold' | 'Resolved'
export type Priority = 1 | 2 | 3 | 4
export type Incident = {
    number: string
    short: string
    priority: Priority
    state: IncidentState
    assignee: string // '' = unassigned
    group: string
    caller: string
    opened: string // 'YYYY-MM-DDTHH:mm'
    updated: string // 'YYYY-MM-DDTHH:mm'
    sla: number // percent of SLA time used, 0-100
    missed?: boolean // resolved after the SLA due time
    slaDue: string // display string, e.g. 'Dec 14, 16:12'
    desc: string
}
export type ColumnKey = 'number' | 'short' | 'priority' | 'state' | 'assignee' | 'opened'
export type SortDir = 'asc' | 'desc'
export type Sort = { key: ColumnKey; dir: SortDir } | null
export type Filters = { state: IncidentState | 'All'; priority: Priority | 'all'; after: string; query: string }
export type HelpTopic = 'page' | 'open' | 'critical' | 'sla' | 'target'

export type ScoreCard = {
    id: HelpTopic
    title: string
    subtitle: string
    value: string
    progress?: { value: number; tone: 'success' | 'primary'; text: string }
}

export const INCIDENTS: Incident[] = [
    { number: 'INC0010041', short: 'VPN drops every 10 minutes for remote staff', priority: 2, state: 'In progress', assignee: 'Priya Nair', group: 'Network', caller: 'Tom Becker', opened: '2026-12-14T08:12', updated: '2026-12-14T10:40', sla: 62, slaDue: 'Dec 14, 16:12', desc: 'Remote staff on the corporate VPN lose the connection about every ten minutes and have to sign in again. Started after the gateway update on Dec 13.' },
    { number: 'INC0010040', short: 'Email delivery delayed to external domains', priority: 1, state: 'In progress', assignee: 'Marco Silva', group: 'Messaging', caller: 'Ana Costa', opened: '2026-12-14T07:05', updated: '2026-12-14T10:58', sla: 88, slaDue: 'Dec 14, 11:05', desc: 'Outbound mail to external domains sits in the queue for up to 40 minutes. Internal mail is not affected.' },
    { number: 'INC0010039', short: 'Laptop will not boot after update', priority: 3, state: 'New', assignee: '', group: 'Service Desk', caller: 'Jonas Weber', opened: '2026-12-13T16:47', updated: '2026-12-13T16:47', sla: 35, slaDue: 'Dec 16, 16:47', desc: "The laptop shows the manufacturer logo and restarts in a loop since last night's update." },
    { number: 'INC0010038', short: 'Cannot access payroll portal', priority: 2, state: 'On hold', assignee: 'Aiko Tanaka', group: 'HR Systems', caller: 'Grace Liu', opened: '2026-12-13T14:20', updated: '2026-12-14T09:02', sla: 40, slaDue: 'Dec 14, 22:20', desc: 'Sign-in to the payroll portal returns an access error. Waiting for the vendor to confirm the role mapping.' },
    { number: 'INC0010037', short: 'Printer on floor 3 jams on duplex', priority: 4, state: 'New', assignee: '', group: 'Service Desk', caller: 'Omar Haddad', opened: '2026-12-13T11:31', updated: '2026-12-13T11:31', sla: 18, slaDue: 'Dec 20, 11:31', desc: 'Double-sided jobs jam on the shared printer near the north stairs. Single-sided printing works.' },
    { number: 'INC0010036', short: 'Shared drive permissions missing for new hire', priority: 3, state: 'In progress', assignee: 'Lena Fischer', group: 'Identity', caller: 'Ravi Patel', opened: '2026-12-13T09:58', updated: '2026-12-14T08:30', sla: 51, slaDue: 'Dec 16, 09:58', desc: 'A new team member cannot open the Finance shared drive. Their manager approved access on Dec 12.' },
    { number: 'INC0010035', short: 'Teams calls drop in building B', priority: 2, state: 'New', assignee: 'Priya Nair', group: 'Network', caller: 'Elena Rossi', opened: '2026-12-12T15:40', updated: '2026-12-13T10:12', sla: 74, slaDue: 'Dec 14, 23:40', desc: 'Calls in building B drop after a few minutes on Wi-Fi. Wired desks are fine.' },
    { number: 'INC0010034', short: 'Password reset link expired', priority: 4, state: 'Resolved', assignee: 'Lena Fischer', group: 'Identity', caller: 'Kim Nguyen', opened: '2026-12-12T13:02', updated: '2026-12-12T14:10', sla: 100, slaDue: 'Dec 19, 13:02', desc: 'The reset link expired before the user opened it. Sent a new link and confirmed sign-in.' },
    { number: 'INC0010033', short: 'ERP batch job failed overnight', priority: 1, state: 'Resolved', assignee: 'Marco Silva', group: 'ERP', caller: 'System monitor', opened: '2026-12-11T02:15', updated: '2026-12-11T09:48', sla: 100, missed: true, slaDue: 'Dec 11, 06:15', desc: 'The nightly posting job stopped on a locked table. Restarted the job after the lock cleared.' },
    { number: 'INC0010032', short: 'Monitor flickers at docking station', priority: 4, state: 'Resolved', assignee: 'Sam Okafor', group: 'Field Services', caller: 'Lucy Brown', opened: '2026-12-10T10:25', updated: '2026-12-11T15:00', sla: 100, slaDue: 'Dec 17, 10:25', desc: 'Replaced the display cable at desk 4.12.' },
    { number: 'INC0010031', short: 'Badge reader offline at north entrance', priority: 3, state: 'On hold', assignee: 'Sam Okafor', group: 'Facilities', caller: 'Front desk', opened: '2026-12-10T08:03', updated: '2026-12-13T12:20', sla: 66, slaDue: 'Dec 15, 08:03', desc: 'The reader shows no lights. A replacement part is on order.' },
    { number: 'INC0010030', short: 'CRM search returns no results', priority: 2, state: 'In progress', assignee: 'Aiko Tanaka', group: 'CRM', caller: 'Diego Ramos', opened: '2026-12-09T16:44', updated: '2026-12-14T09:15', sla: 95, slaDue: 'Dec 14, 12:44', desc: 'Searching accounts by name returns nothing. Searching by account number works.' },
    { number: 'INC0010029', short: 'Wi-Fi slow in conference room 4A', priority: 3, state: 'Resolved', assignee: 'Priya Nair', group: 'Network', caller: 'Sara Ali', opened: '2026-12-09T09:12', updated: '2026-12-10T11:30', sla: 100, slaDue: 'Dec 12, 09:12', desc: 'Moved the room to a less busy access point channel.' },
    { number: 'INC0010028', short: 'Software request stuck in approval', priority: 4, state: 'In progress', assignee: 'Lena Fischer', group: 'Identity', caller: 'Noah Kim', opened: '2026-12-08T14:36', updated: '2026-12-13T17:05', sla: 44, slaDue: 'Dec 15, 14:36', desc: 'The approval task went to a manager who has left. Reassigning it to the new manager.' },
]

export const COLUMNS: { key: ColumnKey; label: string }[] = [
    { key: 'number', label: 'Number' },
    { key: 'short', label: 'Short description' },
    { key: 'priority', label: 'Priority' },
    { key: 'state', label: 'State' },
    { key: 'assignee', label: 'Assigned to' },
    { key: 'opened', label: 'Opened' },
]

export const DEFAULT_SORTABLE: Record<ColumnKey, boolean> = {
    number: true,
    short: false,
    priority: true,
    state: true,
    assignee: true,
    opened: true,
}

export const DEFAULT_SORT: Sort = { key: 'opened', dir: 'desc' }

export const EMPTY_FILTERS: Filters = { state: 'All', priority: 'all', after: '', query: '' }

export const PRIORITY_LABEL: Record<Priority, string> = {
    1: '1 - Critical',
    2: '2 - High',
    3: '3 - Moderate',
    4: '4 - Low',
}

export const STATES: IncidentState[] = ['New', 'In progress', 'On hold', 'Resolved']

export const WEEKLY_TARGET = 6

export const HELP: Record<HelpTopic, { label: string; title: string; intro: string; sections: { heading: string; body: string }[] }> = {
    page: {
        label: 'This dashboard',
        title: 'About this dashboard',
        intro: 'Track the incidents assigned to your groups. The cards count what needs attention now, and the list shows each incident.',
        sections: [
            { heading: 'Score cards', body: 'Each card counts incidents that need attention. A bar under the number shows progress toward a goal. Select ? on a card to see how it is counted.' },
            { heading: 'State badges', body: 'Each badge shows how many incidents are in that state. Select one to show only those incidents, or All to show every state.' },
            { heading: 'Filters', body: 'Priority, Opened on or after and Assigned to narrow the list together. Assigned to suggests names as you type. Clear filters resets all of them.' },
            { heading: 'Sorting the list', body: 'Select a header with arrows to sort by it. Select it again to reverse the order, and a third time to stop sorting. Sortable columns turns sorting on or off for each header.' },
            { heading: 'Incident details', body: 'Select an incident number or its row to open the details in this panel.' },
        ],
    },
    open: {
        label: 'Open incidents',
        title: 'Open incidents',
        intro: 'Incidents in your groups that are not resolved yet.',
        sections: [
            { heading: 'How it is counted', body: 'Every incident whose state is New, In progress or On hold. Resolved incidents are not counted.' },
            { heading: 'What to do', body: 'Select the New badge to see what still needs an owner, then sort by Priority.' },
        ],
    },
    critical: {
        label: 'Critical',
        title: 'Critical incidents',
        intro: 'Open incidents with priority 1. They have the shortest SLA target.',
        sections: [
            { heading: 'How it is counted', body: 'Every open incident whose priority is 1 - Critical.' },
            { heading: 'What to do', body: 'Open each one and check the SLA bar in its details. Escalate when it passes 75%.' },
        ],
    },
    sla: {
        label: 'Resolved within SLA',
        title: 'Resolved within SLA',
        intro: 'The share of incidents resolved in the last 7 days before their SLA due time.',
        sections: [
            { heading: 'How it is counted', body: 'Incidents resolved on time, divided by all incidents resolved in the last 7 days. The bar fills toward 100%.' },
            { heading: 'Why it matters', body: 'A falling share means work is waiting too long before someone picks it up.' },
        ],
    },
    target: {
        label: 'Weekly target',
        title: 'Weekly target',
        intro: 'Incidents resolved this week, against the team target.',
        sections: [
            { heading: 'How it is counted', body: 'Incidents resolved since Monday, against a target of 6. The bar stops at 100% once the target is passed.' },
            { heading: 'Changing the target', body: 'Your team lead sets the target in the dashboard settings.' },
        ],
    },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// '2026-12-14T08:12' -> 'Dec 14, 08:12'
export function formatDate(iso: string): string {
    const month = MONTHS[Number(iso.slice(5, 7)) - 1]
    return `${month} ${Number(iso.slice(8, 10))}, ${iso.slice(11, 16)}`
}

export function filterIncidents(list: Incident[], filters: Filters): Incident[] {
    const query = filters.query.trim().toLowerCase()
    return list.filter(
        (incident) =>
            (filters.state === 'All' || incident.state === filters.state) &&
            (filters.priority === 'all' || String(incident.priority) === String(filters.priority)) &&
            (!filters.after || incident.opened.slice(0, 10) >= filters.after) &&
            (!query || (incident.assignee || 'unassigned').toLowerCase().includes(query))
    )
}

// Unassigned sorts as '~', which is after every name, so it comes last ascending and first descending.
const UNASSIGNED_SORT_VALUE = '~'

function sortValue(incident: Incident, key: ColumnKey): string | number {
    switch (key) {
        case 'priority':
            return incident.priority
        case 'state':
            return STATES.indexOf(incident.state)
        case 'assignee':
            return incident.assignee || UNASSIGNED_SORT_VALUE
        case 'number':
            return incident.number
        case 'short':
            return incident.short
        case 'opened':
            return incident.opened
    }
}

export function sortIncidents(list: Incident[], sort: Sort, sortable: Record<ColumnKey, boolean>): Incident[] {
    if (!sort || !sortable[sort.key]) return [...list]
    const direction = sort.dir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
        const x = sortValue(a, sort.key)
        const y = sortValue(b, sort.key)
        return (x < y ? -1 : x > y ? 1 : 0) * direction
    })
}

// Header click cycle: a new column sorts ascending, then descending, then stops sorting.
export function nextSort(sort: Sort, key: ColumnKey): Sort {
    if (!sort || sort.key !== key) return { key, dir: 'asc' }
    if (sort.dir === 'asc') return { key, dir: 'desc' }
    return null
}

export function stateCounts(list: Incident[]): Record<IncidentState | 'All', number> {
    const counts: Record<IncidentState | 'All', number> = { All: list.length, New: 0, 'In progress': 0, 'On hold': 0, Resolved: 0 }
    for (const incident of list) counts[incident.state] += 1
    return counts
}

export function assigneeNames(list: Incident[]): string[] {
    const names = new Set<string>()
    for (const incident of list) {
        if (incident.assignee) names.add(incident.assignee)
    }
    return [...names].sort()
}

export function scoreCards(list: Incident[]): ScoreCard[] {
    const open = list.filter((incident) => incident.state !== 'Resolved')
    const critical = open.filter((incident) => incident.priority === 1)
    const resolved = list.filter((incident) => incident.state === 'Resolved')
    const onTime = resolved.filter((incident) => !incident.missed).length
    const slaPercent = resolved.length === 0 ? 0 : Math.round((onTime / resolved.length) * 100)
    const targetPercent = Math.round((resolved.length / WEEKLY_TARGET) * 100)

    return [
        { id: 'open', title: 'Open incidents', subtitle: 'Not yet resolved', value: String(open.length) },
        { id: 'critical', title: 'Critical', subtitle: 'Priority 1, not resolved', value: String(critical.length) },
        {
            id: 'sla',
            title: 'Resolved within SLA',
            subtitle: 'Last 7 days',
            value: `${slaPercent}%`,
            progress: { value: slaPercent, tone: 'success', text: `${onTime} of ${resolved.length} resolved on time` },
        },
        {
            id: 'target',
            title: 'Weekly target',
            subtitle: 'Incidents resolved this week',
            value: `${resolved.length} / ${WEEKLY_TARGET}`,
            progress: { value: Math.min(targetPercent, 100), tone: 'primary', text: `${targetPercent}% of the weekly target` },
        },
    ]
}
