/**
 * Unit tests for the DataTable page model in src/client/components/data-table/pageItems.ts (pageCount, clampPage,
 * pageItems). Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { clampPage, pageCount, pageItems } from '../src/client/components/data-table/pageItems.ts'

let cases = 0
function check(name, run) {
    cases++
    try {
        run()
    } catch (error) {
        console.error(`test-page-items: "${name}" failed`)
        throw error
    }
}

check('one page shows only page 1', () => {
    assert.deepEqual(pageItems(1, 1), [1])
})

check('7 pages are all shown, with no gaps, from page 1', () => {
    assert.deepEqual(pageItems(1, 7), [1, 2, 3, 4, 5, 6, 7])
})

check('7 pages are all shown, with no gaps, from page 7', () => {
    assert.deepEqual(pageItems(7, 7), [1, 2, 3, 4, 5, 6, 7])
})

check('20 pages, page 1: the first five, a gap, then the last', () => {
    assert.deepEqual(pageItems(1, 20), [1, 2, 3, 4, 5, 'gap-end', 20])
})

check('20 pages, page 4: still in the first block', () => {
    assert.deepEqual(pageItems(4, 20), [1, 2, 3, 4, 5, 'gap-end', 20])
})

check('20 pages, page 5: the window around the page', () => {
    assert.deepEqual(pageItems(5, 20), [1, 'gap-start', 4, 5, 6, 'gap-end', 20])
})

check('20 pages, page 10: the window around the page', () => {
    assert.deepEqual(pageItems(10, 20), [1, 'gap-start', 9, 10, 11, 'gap-end', 20])
})

check('20 pages, page 16: the window still has a gap after it', () => {
    assert.deepEqual(pageItems(16, 20), [1, 'gap-start', 15, 16, 17, 'gap-end', 20])
})

check('20 pages, page 17: the last block starts', () => {
    assert.deepEqual(pageItems(17, 20), [1, 'gap-start', 16, 17, 18, 19, 20])
})

check('20 pages, page 20: the last block', () => {
    assert.deepEqual(pageItems(20, 20), [1, 'gap-start', 16, 17, 18, 19, 20])
})

check('8 pages, page 4: the first block with a gap before the last', () => {
    assert.deepEqual(pageItems(4, 8), [1, 2, 3, 4, 5, 'gap-end', 8])
})

check('8 pages, page 5: the last block with a gap after the first', () => {
    assert.deepEqual(pageItems(5, 8), [1, 'gap-start', 4, 5, 6, 7, 8])
})

check('20 pages: every page has 7 entries and the current page is one of them', () => {
    for (let page = 1; page <= 20; page++) {
        const items = pageItems(page, 20)
        assert.equal(items.length, 7, `length for page ${page}`)
        assert.ok(items.includes(page), `page ${page} is in its own strip`)
    }
})

check('pageCount: an empty list still has one page', () => {
    assert.equal(pageCount(0, 10), 1)
})

check('pageCount: 14 rows at 10 a page is 2 pages', () => {
    assert.equal(pageCount(14, 10), 2)
})

check('pageCount: 20 rows at 10 a page is 2 pages', () => {
    assert.equal(pageCount(20, 10), 2)
})

check('clampPage: a page below 1 becomes 1', () => {
    assert.equal(clampPage(0, 3), 1)
})

check('clampPage: a page above the count becomes the count', () => {
    assert.equal(clampPage(5, 3), 3)
})

console.log(`test-page-items passed (${cases} cases)`)
