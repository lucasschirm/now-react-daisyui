import type { JSX } from 'react'
import { X } from 'lucide-react'
import { PRIORITY_BADGE, STATUS_DOT } from './IncidentTable'
import { PRIORITY_LABEL, formatDate, type Incident } from './incidents'

type SlaTone = 'success' | 'warning' | 'error'

const SLA_PROGRESS: Record<SlaTone, string> = {
    success: 'progress progress-success w-full',
    warning: 'progress progress-warning w-full',
    error: 'progress progress-error w-full',
}

// A resolved incident is green when it met its SLA and red when it missed it. An open one turns amber at 50%, red at 80%.
function slaTone(incident: Incident): SlaTone {
    if (incident.state === 'Resolved') return incident.missed ? 'error' : 'success'
    if (incident.sla < 50) return 'success'
    return incident.sla < 80 ? 'warning' : 'error'
}

function slaText(incident: Incident): string {
    if (incident.state !== 'Resolved') return `${incident.sla}% used`
    return incident.missed ? 'Missed' : 'Met'
}

function slaNote(incident: Incident): string {
    if (incident.state !== 'Resolved') return `Due ${incident.slaDue}`
    return incident.missed ? 'Resolved after the due time.' : 'Resolved before the due time.'
}

function activityLog(incident: Incident): { text: string; when: string }[] {
    const opened = formatDate(incident.opened)
    const updated = formatDate(incident.updated)
    const owner = incident.assignee || 'Unassigned'
    const latest =
        incident.state === 'Resolved'
            ? `Resolved by ${owner}`
            : incident.assignee
              ? `Work note added by ${incident.assignee}`
              : `Waiting in the ${incident.group} queue`
    return [
        { text: latest, when: updated },
        { text: `Assigned to ${incident.group}`, when: opened },
        { text: `Opened by ${incident.caller}`, when: opened },
    ]
}

// The record drawer's body: SLA, details, description and activity for one incident.
export default function RecordContent({ incident, onClose }: { incident: Incident; onClose: () => void }): JSX.Element {
    const tone = slaTone(incident)
    const owner = incident.assignee || 'Unassigned'
    const fields = [
        { label: 'Caller', value: incident.caller },
        { label: 'Assigned to', value: owner },
        { label: 'Assignment group', value: incident.group },
        { label: 'Opened', value: formatDate(incident.opened) },
        { label: 'Updated', value: formatDate(incident.updated) },
        { label: 'SLA due', value: incident.slaDue },
    ]

    return (
        <>
            <header className="flex flex-col gap-3 px-6 pt-6 pb-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-semibold text-base-content/70">{incident.number}</span>
                        <h2 id="dashboard-record-title" className="text-xl leading-tight font-bold">
                            {incident.short}
                        </h2>
                    </div>
                    <button type="button" className="btn btn-ghost btn-circle" aria-label="Close details" data-drawer-close onClick={onClose}>
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                <div className="flex flex-wrap gap-2">
                    <span className={PRIORITY_BADGE[incident.priority]}>{PRIORITY_LABEL[incident.priority]}</span>
                    <span className="badge badge-outline gap-2">
                        <span className={STATUS_DOT[incident.state]} aria-hidden="true"></span>
                        {incident.state}
                    </span>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
                <section aria-labelledby="record-sla" className="flex flex-col gap-2 rounded-box bg-base-200 p-4">
                    <div className="flex items-baseline justify-between gap-3">
                        <h3 id="record-sla" className="font-bold">
                            SLA
                        </h3>
                        <span className="text-sm font-semibold">{slaText(incident)}</span>
                    </div>
                    <progress className={SLA_PROGRESS[tone]} value={incident.sla} max={100} aria-labelledby="record-sla" />
                    <span className="text-xs text-base-content/70">{slaNote(incident)}</span>
                </section>

                <section aria-labelledby="record-details" className="flex flex-col gap-3">
                    <h3 id="record-details" className="font-bold">
                        Details
                    </h3>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5">
                        {fields.map((field) => (
                            <div key={field.label} className="flex min-w-0 flex-col gap-0.5">
                                <dt className="text-xs font-semibold text-base-content/70">{field.label}</dt>
                                <dd className="break-words">{field.value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section aria-labelledby="record-description" className="flex flex-col gap-1.5">
                    <h3 id="record-description" className="font-bold">
                        Description
                    </h3>
                    <p>{incident.desc}</p>
                </section>

                <section aria-labelledby="record-activity" className="flex flex-col gap-3">
                    <h3 id="record-activity" className="font-bold">
                        Activity
                    </h3>
                    <ol className="flex flex-col gap-3.5">
                        {activityLog(incident).map((entry) => (
                            <li key={entry.text} className="grid grid-cols-[0.75rem_minmax(0,1fr)] gap-3">
                                <span aria-hidden="true" className="mt-1.5 size-2.5 rounded-full border-2 border-primary"></span>
                                <div className="flex flex-col">
                                    <span>{entry.text}</span>
                                    <span className="text-xs text-base-content/70">{entry.when}</span>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>

            <footer className="flex flex-wrap gap-2 border-t border-base-300 p-6">
                <button type="button" className="btn btn-primary">
                    Open full record
                </button>
                <button type="button" className="btn btn-secondary">
                    Assign to me
                </button>
            </footer>
        </>
    )
}
