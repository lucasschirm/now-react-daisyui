/**
 * @file Page state for a DataTable: the current page, the rows on it, and the props the pagination row needs.
 */
import { useState } from 'react'
import { clampPage, pageCount } from './pageItems'

/** What the pagination row needs to show and change the current page. */
export type Pagination = {
    page: number
    pageSize: number
    total: number
    onPageChange: (page: number) => void
}

/** The result of `usePagination`: the rows of the current page, a setter for it, and the pagination row props. */
export type PaginationState<T> = {
    rows: T[]
    setPage: (page: number) => void
    pagination: Pagination
}

/**
 * Keeps the current page of a list and returns the rows on that page.
 *
 * The stored page is clamped during render, so a page that is out of range after the list shrinks goes back into range
 * and stays there when the list grows again.
 *
 * @param items - All rows.
 * @param pageSize - Rows per page.
 * @returns The rows of the current page, the setter, and the props for `TablePagination`.
 */
export function usePagination<T>(items: T[], pageSize: number): PaginationState<T> {
    const [storedPage, setStoredPage] = useState(1)
    const count = pageCount(items.length, pageSize)
    const page = clampPage(storedPage, count)
    if (page !== storedPage) setStoredPage(page)

    const start = (page - 1) * pageSize
    const rows = items.slice(start, start + pageSize)
    return {
        rows,
        setPage: setStoredPage,
        pagination: { page, pageSize, total: items.length, onPageChange: setStoredPage },
    }
}
