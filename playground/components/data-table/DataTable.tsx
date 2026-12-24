/**
 * @file Reusable table with optional pinned header, full-height scrolling and a pagination row under it.
 */
import { useLayoutEffect, useRef } from 'react'
import type { ComponentProps, JSX } from 'react'
import TablePagination from './TablePagination'
import type { Pagination } from './usePagination'

/**
 * Props for `DataTable`. Every table prop not listed here (children, ref, aria-*, data-*, onClick, ...) goes to the
 * `<table>`.
 */
export type DataTableProps = ComponentProps<'table'> & {
    pagination?: Pagination
    paginationClassName?: string
    fixedHeader?: boolean
    fullHeight?: boolean
    boxClassName?: string
}

// daisyUI paints pinned rows and columns bg-base-100, but the table sits on a card (bg-es-card), which differs in the
// dark themes. So the pinned cells take the card colour, and zebra-striped pinned cells keep the stripe colour.
const FIXED_HEADER_CLASS = 'table-pin-rows [&_thead_tr]:bg-es-card [&_tfoot_tr]:bg-es-card'
const PINNED_COLUMN_CLASS = '[&.table-pin-cols_tr_th]:bg-es-card [&.table-zebra.table-pin-cols_tbody_tr:nth-child(even)_th]:bg-base-200'
const ROOT_CLASS = 'flex min-w-0 flex-col'
const FULL_HEIGHT_ROOT_CLASS = 'flex h-full min-h-0 min-w-0 flex-1 flex-col'
const BOX_CLASS = 'overflow-auto'
const FULL_HEIGHT_BOX_CLASS = 'min-h-0 flex-1 overflow-auto'

/**
 * A table in a scrolling box, with an optional pagination row below it. A new page starts at its first row.
 *
 * @param props - Table props plus the DataTable options.
 * @returns The table and, when `pagination` is given, its pagination row.
 */
export default function DataTable({
    pagination,
    paginationClassName,
    fixedHeader,
    fullHeight,
    boxClassName,
    className,
    ...tableProps
}: DataTableProps): JSX.Element {
    const boxRef = useRef<HTMLDivElement>(null)
    const page = pagination?.page

    useLayoutEffect(() => {
        if (boxRef.current) boxRef.current.scrollTop = 0
    }, [page])

    const tableClass = [
        'table',
        fixedHeader ? FIXED_HEADER_CLASS : undefined,
        PINNED_COLUMN_CLASS,
        className,
    ]
        .filter(Boolean)
        .join(' ')
    const boxClass = [fullHeight ? FULL_HEIGHT_BOX_CLASS : BOX_CLASS, boxClassName].filter(Boolean).join(' ')

    return (
        <div className={fullHeight ? FULL_HEIGHT_ROOT_CLASS : ROOT_CLASS}>
            <div ref={boxRef} data-table-box="" className={boxClass}>
                <table {...tableProps} className={tableClass} />
            </div>
            {pagination && <TablePagination {...pagination} className={paginationClassName} />}
        </div>
    )
}
