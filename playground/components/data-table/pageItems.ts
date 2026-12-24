/**
 * @file Page-number model for the DataTable pagination: which page numbers to show for a page and a page count,
 * with gaps where pages are skipped. Pure functions with no imports, so scripts/test-page-items.mjs loads this file directly.
 */

/** One entry of the pagination strip: a page number, or a gap (shown as an ellipsis) standing in for skipped pages. */
export type PageItem = number | 'gap-start' | 'gap-end'

const MAX_PAGES_WITHOUT_GAPS = 7
const NEAR_START_LIMIT = 4
const NEAR_END_DISTANCE = 3

/**
 * Number of pages for a list of `total` rows, at `pageSize` rows a page. An empty list still has one page.
 *
 * @param total - Number of rows.
 * @param pageSize - Rows per page.
 * @returns At least 1.
 */
export function pageCount(total: number, pageSize: number): number {
    return Math.max(1, Math.ceil(total / pageSize))
}

/**
 * Limits a page number to the range 1..count.
 *
 * @param page - Requested page number.
 * @param count - Number of pages.
 * @returns The page number, moved into 1..count.
 */
export function clampPage(page: number, count: number): number {
    return Math.min(Math.max(page, 1), count)
}

/**
 * The entries to show in the pagination strip. Up to 7 pages are shown in full. Beyond that, the first and last pages
 * are always shown, with a gap where pages are skipped, and the current page and its neighbours in the middle.
 *
 * @param page - The current page, 1..count.
 * @param count - Number of pages.
 * @returns The page numbers and gaps, in order.
 */
export function pageItems(page: number, count: number): PageItem[] {
    if (count <= MAX_PAGES_WITHOUT_GAPS) return [...Array(count).keys()].map((index) => index + 1)
    if (page <= NEAR_START_LIMIT) return [1, 2, 3, 4, 5, 'gap-end', count]
    if (page >= count - NEAR_END_DISTANCE) return [1, 'gap-start', count - 4, count - 3, count - 2, count - 1, count]
    return [1, 'gap-start', page - 1, page, page + 1, 'gap-end', count]
}
