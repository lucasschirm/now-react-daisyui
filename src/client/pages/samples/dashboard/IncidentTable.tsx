import type { JSX } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, SlidersHorizontal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { COLUMNS, PRIORITY_LABEL, formatDate, type ColumnKey, type Incident, type IncidentState, type Priority, type Sort, type SortDir } from './incidents'
import { useDropdown } from './useDropdown'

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

const SORT_ICON: Record<SortDir | 'none', LucideIcon> = {
    none: ChevronsUpDown,
    asc: ArrowUp,
    desc: ArrowDown,
}

// The "Sortable columns" menu: one toggle per header. Turning a column off is handled by the page, which clears its sort.
function SortableColumnsMenu({ sortable, onToggle }: { sortable: Record<ColumnKey, boolean>; onToggle: (key: ColumnKey) => void }): JSX.Element {
    const menu = useDropdown()

    return (
        <div ref={menu.wrapRef} className={menu.open ? 'dropdown dropdown-end dropdown-open' : 'dropdown dropdown-end'}>
            <button
                ref={menu.triggerRef}
                type="button"
                className="btn btn-outline btn-sm"
                aria-haspopup={true}
                aria-expanded={menu.open}
                onClick={menu.toggle}
            >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Sortable columns
            </button>
            {menu.open && (
                <div className="dropdown-content top-full right-0 z-10 mt-1.5 flex w-72 flex-col gap-1 rounded-box bg-base-100 p-3 shadow">
                    <p className="px-1 pb-1 text-xs text-base-content/70">Turn sorting on or off for each header.</p>
                    {COLUMNS.map((column) => (
                        <label key={column.key} className="flex cursor-pointer items-center justify-between gap-3 rounded-field px-1 py-2">
                            <span>{column.label}</span>
                            <input
                                type="checkbox"
                                className="toggle toggle-sm"
                                checked={sortable[column.key]}
                                onChange={() => onToggle(column.key)}
                            />
                        </label>
                    ))}
                </div>
            )}
        </div>
    )
}

export default function IncidentTable({
    rows,
    total,
    sort,
    sortable,
    selected,
    onSort,
    onToggleSortable,
    onSelect,
    onClearFilters,
}: {
    rows: Incident[]
    total: number
    sort: Sort
    sortable: Record<ColumnKey, boolean>
    selected: string | null
    onSort: (key: ColumnKey) => void
    onToggleSortable: (key: ColumnKey) => void
    onSelect: (number: string) => void
    onClearFilters: () => void
}): JSX.Element {
    return (
        <section aria-labelledby="incidents-title" className="card bg-base-100 shadow">
            <div className="card-body gap-0 p-0">
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                    <div className="flex items-baseline gap-2.5">
                        <h2 id="incidents-title" className="text-lg font-bold">
                            Incidents
                        </h2>
                        <span className="text-sm text-base-content/70">
                            Showing {rows.length} of {total}
                        </span>
                    </div>
                    <SortableColumnsMenu sortable={sortable} onToggle={onToggleSortable} />
                </div>

                <div className="overflow-x-auto">
                    <table className="table table-zebra min-w-[56rem]">
                        <thead>
                            <tr>
                                {COLUMNS.map((column) => {
                                    const sortOn = sortable[column.key]
                                    const direction = sort && sort.key === column.key && sortOn ? sort.dir : null
                                    const Icon = SORT_ICON[direction ?? 'none']
                                    return (
                                        <th
                                            key={column.key}
                                            scope="col"
                                            aria-sort={sortOn ? (direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none') : undefined}
                                            className="whitespace-nowrap px-2 py-1.5 text-xs font-semibold text-base-content/70"
                                        >
                                            {sortOn ? (
                                                <button type="button" className="btn btn-ghost btn-sm font-semibold" onClick={() => onSort(column.key)}>
                                                    <span>{column.label}</span>
                                                    <Icon size={14} aria-hidden="true" />
                                                </button>
                                            ) : (
                                                <span className="inline-flex h-8 items-center px-2">{column.label}</span>
                                            )}
                                        </th>
                                    )
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((incident) => {
                                const isSelected = incident.number === selected
                                return (
                                    <tr
                                        key={incident.number}
                                        data-selected={isSelected ? 'true' : undefined}
                                        className={isSelected ? 'cursor-pointer bg-primary/15 hover:bg-primary/20' : 'cursor-pointer hover:bg-base-300'}
                                        onClick={(event) => {
                                            // A click on a plain cell focuses nothing, so the number button becomes the drawer's opener.
                                            event.currentTarget.querySelector<HTMLButtonElement>('button')?.focus()
                                            onSelect(incident.number)
                                        }}
                                    >
                                        <td className="whitespace-nowrap">
                                            <button
                                                type="button"
                                                className="link link-primary font-semibold"
                                                aria-current={isSelected ? 'true' : undefined}
                                            >
                                                {incident.number}
                                            </button>
                                        </td>
                                        <td className="max-w-90 whitespace-normal">{incident.short}</td>
                                        <td>
                                            <span className={PRIORITY_BADGE[incident.priority]}>{PRIORITY_LABEL[incident.priority]}</span>
                                        </td>
                                        <td className="whitespace-nowrap">
                                            <span className="inline-flex items-center gap-2">
                                                <span className={STATUS_DOT[incident.state]} aria-hidden="true"></span>
                                                {incident.state}
                                            </span>
                                        </td>
                                        <td className={incident.assignee ? 'whitespace-nowrap' : 'whitespace-nowrap text-base-content/60'}>
                                            {incident.assignee || 'Unassigned'}
                                        </td>
                                        <td className="whitespace-nowrap">{formatDate(incident.opened)}</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {rows.length === 0 && (
                    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                        <p className="font-semibold">No incidents match these filters</p>
                        <button type="button" className="btn btn-primary" onClick={onClearFilters}>
                            Clear filters
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}
