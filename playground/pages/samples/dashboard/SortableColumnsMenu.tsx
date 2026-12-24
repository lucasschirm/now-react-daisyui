/**
 * @file The "Sortable columns" menu of the incident table: one toggle per column header. Turning a column off is handled by
 * the page, which clears its sort.
 */
import type { JSX } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { COLUMNS, type ColumnKey } from './incidents'
import { useDropdown } from './useDropdown'

/**
 * @param props.sortable - Whether each column can be sorted.
 * @param props.onToggle - Called with the column whose toggle was changed.
 * @returns The dropdown button and its panel.
 */
export default function SortableColumnsMenu({
    sortable,
    onToggle,
}: {
    sortable: Record<ColumnKey, boolean>
    onToggle: (key: ColumnKey) => void
}): JSX.Element {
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
