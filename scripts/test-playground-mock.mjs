/**
 * Unit tests for the query logic of playground/mock-api.mjs (queryImages). Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { IMAGE_ROWS, queryImages } from '../playground/mock-api.mjs'

const LIST_QUERY = 'ORDERBYname^ORDERBYsys_id'
const nameQuery = (text) => `nameLIKE${text}^ORDERBYname^ORDERBYsys_id`

let cases = 0
function check(name, run) {
    cases++
    try {
        run()
    } catch (error) {
        console.error(`test-playground-mock: "${name}" failed`)
        throw error
    }
}

function sortedByNameThenSysId(rows) {
    return rows.every((row, index) => {
        if (index === 0) return true
        const before = rows[index - 1]
        if (before.name !== row.name) return before.name < row.name
        return before.sys_id < row.sys_id
    })
}

check('the fixture has 120 rows, 100 distinct names and repeated names with distinct sys_ids', () => {
    assert.equal(IMAGE_ROWS.length, 120)
    assert.equal(new Set(IMAGE_ROWS.map((row) => row.name)).size, 100)
    assert.equal(new Set(IMAGE_ROWS.map((row) => row.sys_id)).size, 120)
    for (const row of IMAGE_ROWS) assert.match(row.sys_id, /^[0-9a-f]{32}$/)
})

check('no filter returns every row sorted by name, then sys_id', () => {
    const { rows, total } = queryImages({ query: LIST_QUERY })
    assert.equal(total, 120)
    assert.equal(rows.length, 120)
    assert.ok(sortedByNameThenSysId(rows))
    assert.deepEqual(rows, IMAGE_ROWS)
})

check('the rows carry only sys_id and name', () => {
    for (const row of queryImages({ query: LIST_QUERY }).rows) assert.deepEqual(Object.keys(row).sort(), ['name', 'sys_id'])
})

check('the LIKE filter is a case-insensitive substring match', () => {
    const expected = IMAGE_ROWS.filter((row) => row.name.toLowerCase().includes('chart'))
    assert.ok(expected.length > 0)
    assert.deepEqual(queryImages({ query: nameQuery('chart') }).rows, expected)
    assert.deepEqual(queryImages({ query: nameQuery('CHART') }).rows, expected)
    assert.deepEqual(queryImages({ query: nameQuery('ChArT') }).rows, expected)
    assert.equal(queryImages({ query: nameQuery('chart') }).total, expected.length)
})

check('a filter that matches nothing returns no rows and a total of 0', () => {
    assert.deepEqual(queryImages({ query: nameQuery('no-such-image') }), { rows: [], total: 0 })
})

check('a substring in the middle of a name matches', () => {
    const rows = queryImages({ query: nameQuery('-sand.') }).rows
    assert.ok(rows.length > 0)
    for (const row of rows) assert.ok(row.name.includes('-sand.'))
})

check('paging with limit and offset has no overlap and no gaps', () => {
    const everything = queryImages({ query: LIST_QUERY }).rows
    const pages = []
    for (let offset = 0; offset < everything.length; offset += 7) {
        pages.push(...queryImages({ query: LIST_QUERY, limit: 7, offset }).rows)
    }
    assert.deepEqual(pages, everything)
    assert.equal(new Set(pages.map((row) => row.sys_id)).size, pages.length)
})

check('paging holds for a filtered query, including the duplicated names', () => {
    const everything = queryImages({ query: nameQuery('o') }).rows
    const pages = []
    for (let offset = 0; offset < everything.length; offset += 4) {
        pages.push(...queryImages({ query: nameQuery('o'), limit: 4, offset }).rows)
    }
    assert.deepEqual(pages, everything)
})

check('total does not depend on limit or offset', () => {
    const { total } = queryImages({ query: nameQuery('logo') })
    assert.ok(total > 0)
    assert.equal(queryImages({ query: nameQuery('logo'), limit: 1, offset: 0 }).total, total)
    assert.equal(queryImages({ query: nameQuery('logo'), limit: 2, offset: total - 1 }).total, total)
    assert.equal(queryImages({ query: nameQuery('logo'), limit: 2, offset: total + 50 }).total, total)
})

check('an offset past the end gives no rows', () => {
    assert.deepEqual(queryImages({ query: LIST_QUERY, limit: 5, offset: 500 }).rows, [])
})

check('a query of any other shape returns every row, sorted, with the total of all rows', () => {
    for (const query of ['active=true^ORDERBYname', 'nameLIKEchart', '', 'sys_idISEMPTY']) {
        const result = queryImages({ query })
        assert.equal(result.total, 120, `query "${query}"`)
        assert.deepEqual(result.rows, IMAGE_ROWS, `query "${query}"`)
    }
})

check('the defaults are no limit and no offset', () => {
    assert.equal(queryImages().rows.length, 120)
    assert.equal(queryImages().total, 120)
})

console.log(`test-playground-mock passed (${cases} cases)`)
