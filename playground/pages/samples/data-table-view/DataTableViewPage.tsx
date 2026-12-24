/**
 * @file The Data Table View sample page: every incident in one full-height table, with the filters in a drawer and the
 * record details in the same drawer host as the Dashboard.
 */
import { useCallback, useId, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { Funnel } from 'lucide-react'
import { usePagination } from '../../../components/data-table/usePagination'
import DetailDrawer from '../dashboard/DetailDrawer'
import IncidentTable from '../dashboard/IncidentTable'
import RecordContent from '../dashboard/RecordContent'
import {
    DEFAULT_SORT,
    DEFAULT_SORTABLE,
    EMPTY_FILTERS,
    INCIDENTS,
    assigneeNames,
    filterIncidents,
    nextSort,
    sortIncidents,
    type ColumnKey,
    type Filters,
    type Sort,
} from '../dashboard/incidents'
import FilterDrawer from './FilterDrawer'

// What the details drawer shows. Null means closed.
type DrawerState = { kind: 'filters' } | { kind: 'record' } | null

const PAGE_SIZE = 10
// RecordContent's heading id. RecordContent is shared with the Dashboard, so the drawer is labelled by that id.
const RECORD_TITLE_ID = 'dashboard-record-title'
const ASSIGNEE_NAMES = assigneeNames(INCIDENTS)

// Applied filters, counted one each: state, priority, opened date and assignee text.
function countActiveFilters(filters: Filters): number {
    return [filters.state !== 'All', filters.priority !== 'all', filters.after !== '', filters.query.trim() !== ''].filter(Boolean).length
}

/**
 * @returns The page: the filter button, the paged incident table, and the drawer for filters or record details.
 */
export default function DataTableViewPage(): JSX.Element {
    const [applied, setApplied] = useState<Filters>(EMPTY_FILTERS)
    const [sort, setSort] = useState<Sort>(DEFAULT_SORT)
    const [selected, setSelected] = useState<string | null>(null)
    const [drawer, setDrawer] = useState<DrawerState>(null)
    const filterTitleId = useId()

    const rows = sortIncidents(filterIncidents(INCIDENTS, applied), sort, DEFAULT_SORTABLE)
    const paged = usePagination(rows, PAGE_SIZE)
    const { setPage } = paged
    const selectedIncident = INCIDENTS.find((incident) => incident.number === selected)
    const activeCount = countActiveFilters(applied)

    const closeDrawer = useCallback(() => setDrawer(null), [])

    // A new sort, new filters or a cleared list start again at the first page.
    function changeSort(key: ColumnKey) {
        setSort(nextSort(sort, key))
        setPage(1)
    }

    function applyFilters(filters: Filters) {
        setApplied(filters)
        setPage(1)
        setDrawer(null)
    }

    function clearFilters() {
        setApplied(EMPTY_FILTERS)
        setPage(1)
    }

    let panel: ReactNode = null
    let labelledBy: string | undefined
    if (drawer?.kind === 'filters') {
        labelledBy = filterTitleId
        panel = (
            <FilterDrawer
                applied={applied}
                names={ASSIGNEE_NAMES}
                titleId={filterTitleId}
                onApply={applyFilters}
                onClose={closeDrawer}
            />
        )
    } else if (drawer?.kind === 'record' && selectedIncident) {
        labelledBy = RECORD_TITLE_ID
        panel = <RecordContent incident={selectedIncident} onClose={closeDrawer} />
    }

    const filterButton = (
        <button
            type="button"
            className="btn btn-outline btn-sm"
            aria-expanded={drawer?.kind === 'filters'}
            onClick={() => setDrawer({ kind: 'filters' })}
        >
            <Funnel size={16} aria-hidden="true" />
            Filter
            {activeCount > 0 && (
                <span className="badge badge-primary badge-sm">
                    {activeCount}
                    <span className="sr-only"> active</span>
                </span>
            )}
        </button>
    )

    return (
        <DetailDrawer open={drawer !== null} onClose={closeDrawer} labelledBy={labelledBy} panel={panel} fill>
            <IncidentTable
                rows={paged.rows}
                summary={`${rows.length} of ${INCIDENTS.length} incidents`}
                sort={sort}
                sortable={DEFAULT_SORTABLE}
                selected={selected}
                onSort={changeSort}
                onSelect={(number) => {
                    setSelected(number)
                    setDrawer({ kind: 'record' })
                }}
                onClearFilters={clearFilters}
                actions={filterButton}
                pagination={paged.pagination}
                fixedHeader
                fullHeight
            />
        </DetailDrawer>
    )
}
