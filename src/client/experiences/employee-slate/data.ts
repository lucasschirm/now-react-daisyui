// Placeholder data for the Employee Slate trays and the user menu. Nothing here comes from an instance.

export type SlateNotification = { id: string; title: string; body: string; time: string; unread: boolean }

export const NOTIFICATIONS: SlateNotification[] = [
    { id: 'n1', title: 'Your request was approved', body: 'Laptop refresh request REQ0012045 is approved.', time: '10 min ago', unread: true },
    { id: 'n2', title: 'Task due tomorrow', body: 'Complete the security awareness course by Friday.', time: '1 hour ago', unread: true },
    { id: 'n3', title: 'New policy published', body: 'The travel expense policy was updated this week.', time: 'Yesterday', unread: true },
    { id: 'n4', title: 'Team calendar updated', body: 'The Platform team moved its sprint review to Thursday.', time: 'Yesterday', unread: false },
    { id: 'n5', title: 'Welcome to Employee Slate', body: 'Start with the Home page to see your tasks.', time: 'Last week', unread: false },
]

export const USER = { first: 'Alex', full: 'Alex Morgan', initials: 'AM' }
