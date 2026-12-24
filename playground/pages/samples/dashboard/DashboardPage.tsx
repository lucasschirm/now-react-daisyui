import { useCallback, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { CircleHelp } from 'lucide-react'
import DemoSection from '../../../components/DemoSection'
import { usePageHeader } from '../../../components/shell/pageHeader'
import DetailDrawer from './DetailDrawer'
import FilterBar from './FilterBar'
import HelpContent from './HelpContent'
import IncidentTable from './IncidentTable'
import RecordContent from './RecordContent'
import ScoreCards from './ScoreCards'
import SortableColumnsMenu from './SortableColumnsMenu'
import StateBadges from './StateBadges'
import {
    DEFAULT_SORT,
    DEFAULT_SORTABLE,
    EMPTY_FILTERS,
    INCIDENTS,
    assigneeNames,
    filterIncidents,
    nextSort,
    scoreCards,
    sortIncidents,
    type ColumnKey,
    type Filters,
    type HelpTopic,
    type Sort,
} from './incidents'

// What the details drawer shows. Null means closed.
type DrawerState = { kind: 'help'; topic: HelpTopic } | { kind: 'record' } | null

// The score cards and the assignee names come from all incidents, so filters do not change them.
const CARDS = scoreCards(INCIDENTS)
const ASSIGNEE_NAMES = assigneeNames(INCIDENTS)

// The daisyUI components this page uses. Each name is also its documentation path.
const DAISYUI_COMPONENTS = ['card', 'progress', 'badge', 'dropdown', 'drawer', 'table', 'input']

export default function DashboardPage(): JSX.Element {
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
    const [sort, setSort] = useState<Sort>(DEFAULT_SORT)
    const [sortable, setSortable] = useState<Record<ColumnKey, boolean>>(DEFAULT_SORTABLE)
    const [selected, setSelected] = useState<string | null>(null)
    const [drawer, setDrawer] = useState<DrawerState>(null)

    const closeDrawer = useCallback(() => setDrawer(null), [])
    const openHelp = (topic: HelpTopic) => setDrawer({ kind: 'help', topic })
    const openRecord = (number: string) => {
        setSelected(number)
        setDrawer({ kind: 'record' })
    }

    // Turning a column's sorting off while it is the sorted column clears the sort.
    function toggleSortable(key: ColumnKey) {
        const wasOn = sortable[key]
        setSortable({ ...sortable, [key]: !wasOn })
        if (wasOn && sort?.key === key) setSort(null)
    }

    const rows = sortIncidents(filterIncidents(INCIDENTS, filters), sort, sortable)
    // The header's subtitle follows the filters, which shows a page overriding its registry subtitle at runtime.
    usePageHeader({ subtitle: `Incidents assigned to your groups: ${rows.length} of ${INCIDENTS.length} shown` })
    const clearFilters = () => setFilters(EMPTY_FILTERS)
    const selectedIncident = INCIDENTS.find((incident) => incident.number === selected)

    let panel: ReactNode = null
    let labelledBy: string | undefined
    if (drawer?.kind === 'help') {
        labelledBy = 'dashboard-help-title'
        panel = <HelpContent topic={drawer.topic} onTopic={(topic) => setDrawer({ kind: 'help', topic })} onClose={closeDrawer} />
    } else if (drawer?.kind === 'record' && selectedIncident) {
        labelledBy = 'dashboard-record-title'
        panel = <RecordContent incident={selectedIncident} onClose={closeDrawer} />
    }

    return (
        <DetailDrawer open={drawer !== null} onClose={closeDrawer} labelledBy={labelledBy} panel={panel}>
            <div className="flex flex-col gap-6">
                <DemoSection
                    title="About the Dashboard"
                    actions={
                        <button
                            type="button"
                            className="btn btn-ghost btn-circle btn-sm"
                            aria-label="Help for this page"
                            onClick={() => openHelp('page')}
                        >
                            <CircleHelp size={20} aria-hidden="true" />
                        </button>
                    }
                >
                    <p className="text-base-content/70">Incidents assigned to your groups. Sample data.</p>
                    <p className="text-sm text-base-content/70">
                        Built with daisyUI:{' '}
                        {DAISYUI_COMPONENTS.map((name, index) => (
                            <span key={name}>
                                {index > 0 && (index === DAISYUI_COMPONENTS.length - 1 ? ' and ' : ', ')}
                                <a
                                    className="link link-primary"
                                    href={`https://daisyui.com/components/${name}/`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {name}
                                </a>
                            </span>
                        ))}
                        .
                    </p>
                </DemoSection>

                <ScoreCards cards={CARDS} onHelp={openHelp} />

                <section aria-label="Filters" className="flex flex-col gap-4">
                    <StateBadges
                        incidents={INCIDENTS}
                        value={filters.state}
                        onChange={(state) => setFilters({ ...filters, state })}
                    />
                    <FilterBar filters={filters} names={ASSIGNEE_NAMES} onChange={setFilters} onClear={clearFilters} />
                </section>

                <IncidentTable
                    rows={rows}
                    summary={`Showing ${rows.length} of ${INCIDENTS.length}`}
                    sort={sort}
                    sortable={sortable}
                    selected={selected}
                    onSort={(key) => setSort(nextSort(sort, key))}
                    onSelect={openRecord}
                    onClearFilters={clearFilters}
                    actions={<SortableColumnsMenu sortable={sortable} onToggle={toggleSortable} />}
                />
            </div>
        </DetailDrawer>
    )
}
