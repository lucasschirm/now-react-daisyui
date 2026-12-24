import { useId } from 'react'
import type { JSX, ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DataTable from '../../../components/data-table/DataTable'
import type { Pagination } from '../../../components/data-table/usePagination'
import { COLUMNS, PRIORITY_LABEL, formatDate, type ColumnKey, type Incident, type Sort, type SortDir } from './incidents'
import { PRIORITY_BADGE, STATUS_DOT } from './badges'

const SORT_ICON: Record<SortDir | 'none', LucideIcon> = {
    none: ChevronsUpDown,
    asc: ArrowUp,
    desc: ArrowDown,
}

// A full-height card fills its parent (flex-1) and its body shrinks to fit, so the table box can scroll inside it.
const SECTION_CLASS = 'card bg-es-card shadow'
const FULL_HEIGHT_SECTION_CLASS = 'card min-h-0 flex-1 bg-es-card shadow'
const BODY_CLASS = 'card-body gap-0 p-0'
const FULL_HEIGHT_BODY_CLASS = 'card-body min-h-0 gap-0 p-0'

/** Props for `IncidentTable`. `summary` is the text shown next to the "Incidents" heading. */
export type IncidentTableProps = {
    rows: Incident[]
    summary: string
    sort: Sort
    sortable: Record<ColumnKey, boolean>
    selected: string | null
    onSort: (key: ColumnKey) => void
    onSelect: (number: string) => void
    onClearFilters: () => void
    // Controls shown at the right end of the heading row (the Dashboard's column menu, the Data Table View's filter button).
    actions: ReactNode
    pagination?: Pagination
    // The card fills its parent, and the table scrolls inside it.
    fullHeight?: boolean
    // The header row stays pinned while the rows scroll.
    fixedHeader?: boolean
}

/**
 * The incident list in a card: a heading with its summary and actions, then the table. With no rows, the table gets no
 * pagination or full height, and the empty message sits right under the header row.
 *
 * @param props - See `IncidentTableProps`.
 * @returns The card.
 */
export default function IncidentTable({
    rows,
    summary,
    sort,
    sortable,
    selected,
    onSort,
    onSelect,
    onClearFilters,
    actions,
    pagination,
    fullHeight = false,
    fixedHeader,
}: IncidentTableProps): JSX.Element {
    const headingId = useId()
    const hasRows = rows.length > 0

    return (
        <section aria-labelledby={headingId} className={fullHeight ? FULL_HEIGHT_SECTION_CLASS : SECTION_CLASS}>
            <div className={fullHeight ? FULL_HEIGHT_BODY_CLASS : BODY_CLASS}>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
                    <div className="flex items-baseline gap-2.5">
                        <h2 id={headingId} className="text-lg font-bold">
                            Incidents
                        </h2>
                        <span className="text-sm text-base-content/70">{summary}</span>
                    </div>
                    {actions}
                </div>

                <DataTable
                    className="table-zebra min-w-[56rem]"
                    fixedHeader={fixedHeader}
                    fullHeight={hasRows && fullHeight}
                    pagination={hasRows ? pagination : undefined}
                    paginationClassName="px-4 pb-3 sm:px-6"
                >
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
                                    className={isSelected ? 'cursor-pointer bg-primary/15 hover:bg-primary/20' : 'cursor-pointer hover:bg-base-content/10'}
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
                </DataTable>

                {!hasRows && (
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
