import type { JSX } from 'react'
import type { Incident, IncidentState } from './incidents'
import { stateCounts } from './incidents'

// The state filter row. 'All' is the first badge; the others are the states in STATES order.
type StateFilter = IncidentState | 'All'
const FILTERS: StateFilter[] = ['All', 'New', 'In progress', 'On hold', 'Resolved']

const BADGE_CLASS = {
    active: 'badge badge-lg badge-primary gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2',
    inactive: 'badge badge-lg gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2',
}

export default function StateBadges({
    incidents,
    value,
    onChange,
}: {
    incidents: Incident[]
    value: StateFilter
    onChange: (state: StateFilter) => void
}): JSX.Element {
    const counts = stateCounts(incidents)
    return (
        <div role="group" aria-label="Filter by state" className="flex flex-wrap gap-2">
            {FILTERS.map((state) => {
                const active = value === state
                return (
                    <button
                        key={state}
                        type="button"
                        aria-pressed={active}
                        className={active ? BADGE_CLASS.active : BADGE_CLASS.inactive}
                        onClick={() => onChange(state)}
                    >
                        <span className="font-bold">{counts[state]}</span>
                        <span>{state}</span>
                    </button>
                )
            })}
        </div>
    )
}
