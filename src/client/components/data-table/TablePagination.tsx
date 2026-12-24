/**
 * @file The pagination row under a DataTable: a summary of the rows shown, and a join group of page buttons.
 */
import type { JSX } from 'react'
import { clampPage, pageCount, pageItems } from './pageItems'
import type { Pagination } from './usePagination'

/** Props for `TablePagination`: the pagination state, plus classes for the row. */
export type TablePaginationProps = Pagination & { className?: string }

const ROOT_CLASS = 'flex shrink-0 flex-wrap items-center justify-between gap-2 pt-3'
const ITEM_CLASS = 'join-item btn btn-sm'
const ACTIVE_ITEM_CLASS = 'join-item btn btn-sm btn-active'
const GAP_CLASS = 'join-item btn btn-sm btn-disabled'

/**
 * Renders the summary ("Showing 1–10 of 25") and the page buttons. An out-of-range page is clamped before it is shown.
 *
 * @param props - The pagination state and an optional class for the row.
 * @returns The pagination row.
 */
export default function TablePagination({ page, pageSize, total, onPageChange, className }: TablePaginationProps): JSX.Element {
    const count = pageCount(total, pageSize)
    const current = clampPage(page, count)
    const first = (current - 1) * pageSize + 1
    const last = Math.min(current * pageSize, total)
    const summary = total === 0 ? 'Showing 0 of 0' : `Showing ${first}–${last} of ${total}`

    return (
        <div className={className ? `${ROOT_CLASS} ${className}` : ROOT_CLASS} data-table-pagination="">
            <p className="text-sm text-base-content/70" aria-live="polite">
                {summary}
            </p>
            <nav aria-label="Pagination">
                <div className="join">
                    <button
                        type="button"
                        className={ITEM_CLASS}
                        aria-label="Previous page"
                        disabled={current === 1}
                        onClick={() => onPageChange(current - 1)}
                    >
                        «
                    </button>
                    {pageItems(current, count).map((item) => {
                        if (typeof item !== 'number') {
                            return (
                                <span key={item} className={GAP_CLASS} aria-hidden="true">
                                    …
                                </span>
                            )
                        }
                        const isCurrent = item === current
                        return (
                            <button
                                key={item}
                                type="button"
                                aria-label={`Page ${item}`}
                                aria-current={isCurrent ? 'page' : undefined}
                                className={isCurrent ? ACTIVE_ITEM_CLASS : ITEM_CLASS}
                                onClick={() => onPageChange(item)}
                            >
                                {item}
                            </button>
                        )
                    })}
                    <button
                        type="button"
                        className={ITEM_CLASS}
                        aria-label="Next page"
                        disabled={current === count}
                        onClick={() => onPageChange(current + 1)}
                    >
                        »
                    </button>
                </div>
            </nav>
        </div>
    )
}
