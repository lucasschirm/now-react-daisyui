import { useId } from 'react'
import type { JSX } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import Typeahead from '../../../components/typeahead/Typeahead'
import { PRIORITY_LABEL, type Filters, type Priority } from './incidents'
import { useDropdown } from './useDropdown'

type PriorityValue = Priority | 'all'

const PRIORITY_OPTIONS: { value: PriorityValue; label: string }[] = [
    { value: 'all', label: 'All priorities' },
    { value: 1, label: PRIORITY_LABEL[1] },
    { value: 2, label: PRIORITY_LABEL[2] },
    { value: 3, label: PRIORITY_LABEL[3] },
    { value: 4, label: PRIORITY_LABEL[4] },
]

function PriorityMenu({ value, onChange }: { value: PriorityValue; onChange: (value: PriorityValue) => void }): JSX.Element {
    const labelId = useId()
    const valueId = useId()
    const menu = useDropdown()
    const current = PRIORITY_OPTIONS.find((option) => option.value === value) ?? PRIORITY_OPTIONS[0]

    function pick(next: PriorityValue) {
        onChange(next)
        menu.close(true)
    }

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <span id={labelId} className="text-sm font-semibold">
                Priority
            </span>
            <div ref={menu.wrapRef} className={menu.open ? 'dropdown dropdown-open' : 'dropdown'}>
                <button
                    ref={menu.triggerRef}
                    type="button"
                    className="input w-full cursor-pointer justify-between sm:w-52"
                    aria-haspopup="menu"
                    aria-expanded={menu.open}
                    aria-labelledby={`${labelId} ${valueId}`}
                    onClick={menu.toggle}
                >
                    <span id={valueId}>{current.label}</span>
                    <ChevronDown size={16} aria-hidden="true" />
                </button>
                {menu.open && (
                    <ul
                        role="menu"
                        aria-label="Priority"
                        className="dropdown-content menu left-0 top-full z-10 mt-1.5 w-56 rounded-box bg-base-100 p-2 shadow"
                    >
                        {PRIORITY_OPTIONS.map((option) => {
                            const checked = option.value === value
                            return (
                                <li key={option.value} role="none">
                                    <button
                                        type="button"
                                        role="menuitemradio"
                                        aria-checked={checked}
                                        className="flex justify-between"
                                        onClick={() => pick(option.value)}
                                    >
                                        <span>{option.label}</span>
                                        {checked && <Check size={16} aria-hidden="true" />}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>
        </div>
    )
}

// The filters that narrow the list together: priority, opened date, assignee, and a reset.
export default function FilterBar({
    filters,
    names,
    onChange,
    onClear,
}: {
    filters: Filters
    names: string[]
    onChange: (next: Filters) => void
    onClear: () => void
}): JSX.Element {
    const dateId = useId()

    return (
        <div className="flex flex-wrap items-end gap-3">
            <PriorityMenu value={filters.priority} onChange={(priority) => onChange({ ...filters, priority })} />
            <div className="flex w-full flex-col gap-1 sm:w-auto">
                <label htmlFor={dateId} className="text-sm font-semibold">
                    Opened on or after
                </label>
                <input
                    id={dateId}
                    type="date"
                    className="input w-full sm:w-48"
                    value={filters.after}
                    onChange={(event) => onChange({ ...filters, after: event.target.value })}
                />
            </div>
            <Typeahead
                label="Assigned to"
                listLabel="Matching people"
                toggleLabel="Show people"
                placeholder="Type or pick a name"
                items={names}
                getKey={(name) => name}
                getLabel={(name) => name}
                value={filters.query}
                onValueChange={(query) => onChange({ ...filters, query })}
            />
            <button type="button" className="btn btn-ghost w-full sm:w-auto" onClick={onClear}>
                Clear filters
            </button>
        </div>
    )
}
