/**
 * @file The filter panel of the Data Table View: a draft copy of the filters, applied with "Apply filters". The panel is
 * only mounted while it is open, so closing it (Close, Escape or a click on the overlay) discards the draft.
 */
import { useId, useState } from 'react'
import type { FormEvent, JSX } from 'react'
import { X } from 'lucide-react'
import Typeahead from '../../../components/typeahead/Typeahead'
import { EMPTY_FILTERS, PRIORITY_LABEL, STATES, type Filters, type Priority } from '../dashboard/incidents'

const PRIORITIES: Priority[] = [1, 2, 3, 4]

// The select's value is a string. Only the values this panel writes are accepted; anything else leaves the draft as it was.
function parsePriority(value: string): Priority | 'all' | undefined {
    if (value === 'all') return 'all'
    return PRIORITIES.find((priority) => String(priority) === value)
}

/**
 * @param props.applied - The filters the page has applied; the draft starts from them.
 * @param props.names - Every assignee name, for the "Assigned to" suggestions.
 * @param props.titleId - The id of the heading, which the drawer labels itself with.
 * @param props.onApply - Called with the draft when the form is submitted.
 * @param props.onClose - Called by the close button.
 * @returns The header and the form.
 */
export default function FilterDrawer({
    applied,
    names,
    titleId,
    onApply,
    onClose,
}: {
    applied: Filters
    names: string[]
    titleId: string
    onApply: (filters: Filters) => void
    onClose: () => void
}): JSX.Element {
    const [draft, setDraft] = useState<Filters>(applied)
    const stateId = useId()
    const priorityId = useId()
    const dateId = useId()

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        onApply(draft)
    }

    return (
        <>
            <header className="flex items-start justify-between gap-3 px-6 pt-6 pb-4">
                <h2 id={titleId} className="text-xl leading-tight font-bold">
                    Filters
                </h2>
                <button type="button" className="btn btn-ghost btn-circle" aria-label="Close filters" data-drawer-close onClick={onClose}>
                    <X size={20} aria-hidden="true" />
                </button>
            </header>

            <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
                <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-6">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={stateId} className="text-sm font-semibold">
                            State
                        </label>
                        <select
                            id={stateId}
                            className="select w-full"
                            value={draft.state}
                            onChange={(event) => {
                                const state = event.target.value === 'All' ? 'All' : STATES.find((item) => item === event.target.value)
                                if (state !== undefined) setDraft({ ...draft, state })
                            }}
                        >
                            <option value="All">All states</option>
                            {STATES.map((state) => (
                                <option key={state} value={state}>
                                    {state}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={priorityId} className="text-sm font-semibold">
                            Priority
                        </label>
                        <select
                            id={priorityId}
                            className="select w-full"
                            value={String(draft.priority)}
                            onChange={(event) => {
                                const priority = parsePriority(event.target.value)
                                if (priority !== undefined) setDraft({ ...draft, priority })
                            }}
                        >
                            <option value="all">All priorities</option>
                            {PRIORITIES.map((priority) => (
                                <option key={priority} value={priority}>
                                    {PRIORITY_LABEL[priority]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={dateId} className="text-sm font-semibold">
                            Opened on or after
                        </label>
                        <input
                            id={dateId}
                            type="date"
                            className="input w-full"
                            value={draft.after}
                            onChange={(event) => setDraft({ ...draft, after: event.target.value })}
                        />
                    </div>

                    {/* Typeahead fixes its width at sm:w-60; this wrapper makes it fill the panel. */}
                    <div className="[&_.dropdown]:w-full">
                        <Typeahead
                            label="Assigned to"
                            listLabel="Matching people"
                            toggleLabel="Show people"
                            placeholder="Type or pick a name"
                            items={names}
                            getKey={(name) => name}
                            getLabel={(name) => name}
                            value={draft.query}
                            onValueChange={(query) => setDraft({ ...draft, query })}
                        />
                    </div>
                </div>

                <footer className="flex flex-wrap justify-between gap-2 border-t border-base-300 p-6">
                    <button type="button" className="btn btn-ghost" onClick={() => setDraft(EMPTY_FILTERS)}>
                        Clear all
                    </button>
                    <button type="submit" className="btn btn-primary">
                        Apply filters
                    </button>
                </footer>
            </form>
        </>
    )
}
