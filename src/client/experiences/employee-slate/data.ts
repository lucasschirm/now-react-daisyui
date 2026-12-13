// Placeholder data for the Employee Slate trays, the user menu and the section pages. Nothing here comes from an instance.

export type SlateNotification = { id: string; title: string; body: string; time: string; unread: boolean }

export const NOTIFICATIONS: SlateNotification[] = [
    { id: 'n1', title: 'Your request was approved', body: 'Laptop refresh request REQ0012045 is approved.', time: '10 min ago', unread: true },
    { id: 'n2', title: 'Task due tomorrow', body: 'Complete the security awareness course by Friday.', time: '1 hour ago', unread: true },
    { id: 'n3', title: 'New policy published', body: 'The travel expense policy was updated this week.', time: 'Yesterday', unread: true },
    { id: 'n4', title: 'Team calendar updated', body: 'The Platform team moved its sprint review to Thursday.', time: 'Yesterday', unread: false },
    { id: 'n5', title: 'Welcome to Employee Slate', body: 'Start with the Home page to see your tasks.', time: 'Last week', unread: false },
]

export const USER = { first: 'Alex', full: 'Alex Morgan', initials: 'AM' }

export const CHIPS = ['Get Temporary Badge', 'Generate KB Article', 'Generate resolution notes'] as const

export type SlateRequest = {
    number: string
    type: 'Incident' | 'Request'
    title: string
    status: 'New' | 'In Progress' | 'Resolved'
    updated: string
}

export const REQUESTS: SlateRequest[] = [
    { number: 'INC0010001', type: 'Incident', title: 'Employee payroll application is slow', status: 'New', updated: '2 days ago' },
    { number: 'INC0010002', type: 'Incident', title: 'Printer on floor 3 is offline', status: 'In Progress', updated: '1 day ago' },
    { number: 'INC0010003', type: 'Incident', title: 'Laptop battery drains within an hour', status: 'Resolved', updated: '5 days ago' },
    { number: 'INC0010004', type: 'Incident', title: 'VPN disconnects every 20 minutes', status: 'New', updated: '9 days ago' },
    { number: 'INC0010005', type: 'Incident', title: 'Finance shared drive access request', status: 'In Progress', updated: '12 days ago' },
]

export const APPROVALS: { id: string; title: string; requester: string; due: string }[] = [
    { id: 'apr1', title: 'Laptop refresh request REQ0012045', requester: 'Dana Brooks', due: 'Due Dec 18, 2026' },
    { id: 'apr2', title: 'Travel expense report, November', requester: 'Sam Ortiz', due: 'Due Dec 16, 2026' },
    { id: 'apr3', title: 'Access to the Finance shared drive', requester: 'Chen Wei', due: 'Due Dec 20, 2026' },
]

export const PEOPLE: { id: string; name: string; title: string; managerId: string | null }[] = [
    { id: 'dana', name: 'Dana Brooks', title: 'Operations Director', managerId: null },
    { id: 'alex', name: 'Alex Morgan', title: 'Systems Analyst', managerId: 'dana' },
    { id: 'priya', name: 'Priya Shah', title: 'Service Desk Lead', managerId: 'alex' },
    { id: 'sam', name: 'Sam Ortiz', title: 'Procurement Specialist', managerId: 'alex' },
    { id: 'chen', name: 'Chen Wei', title: 'Facilities Coordinator', managerId: 'alex' },
]

export const TYPE_BADGE = 'badge badge-soft badge-neutral'

export const STATUS_BADGE: Record<SlateRequest['status'], string> = {
    New: 'badge badge-soft badge-info',
    'In Progress': 'badge badge-soft badge-info',
    Resolved: 'badge badge-soft badge-success',
}
