/**
 * Unit tests for compareInventories in scripts/playground-inventory.mjs. Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { compareInventories } from './playground-inventory.mjs'

const button = {
    slug: 'button',
    name: 'Button',
    category: 'Actions',
    variations: [{ name: 'Colors' }, { name: 'Sizes' }],
}

let cases = 0
function check(name, run) {
    cases++
    try {
        run()
    } catch (error) {
        console.error(`test-check-playground: "${name}" failed`)
        throw error
    }
}

check('in sync gives no problems', () => {
    const playground = [{ ...button, variations: [{ name: 'Colors' }, { name: 'Sizes' }] }]
    assert.deepEqual(compareInventories([button], playground), [])
})

check('a showcase component missing from the playground is reported once, by slug', () => {
    const fab = { slug: 'fab', name: 'FAB / Speed Dial', category: 'Actions', variations: [{ name: 'Basic' }] }
    const problems = compareInventories([button, fab], [button])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"fab"/)
})

check('a playground component with no showcase page is reported, by slug', () => {
    const problems = compareInventories([button], [button, { ...button, slug: 'nope', name: 'Nope' }])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"nope".*no showcase page/)
})

check('a showcase section with no playground variation is reported with the component and the section title', () => {
    const problems = compareInventories([button], [{ ...button, variations: [{ name: 'Colors' }] }])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"button"/)
    assert.match(problems[0], /"Sizes"/)
})

check('an extra variation marked extra gives no problems', () => {
    const playground = [{ ...button, variations: [{ name: 'Colors' }, { name: 'Sizes' }, { name: 'Edge', extra: true }] }]
    assert.deepEqual(compareInventories([button], playground), [])
})

check('an unmarked variation that is not in the showcase is reported (renamed or removed section)', () => {
    const playground = [{ ...button, variations: [{ name: 'Colors' }, { name: 'Sizes' }, { name: 'Old name' }] }]
    const problems = compareInventories([button], playground)
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"button"/)
    assert.match(problems[0], /"Old name"/)
})

check('a name or category mismatch is reported', () => {
    const renamed = compareInventories([button], [{ ...button, name: 'Buttons' }])
    assert.equal(renamed.length, 1)
    assert.match(renamed[0], /name is "Buttons"/)

    const moved = compareInventories([button], [{ ...button, category: 'Layout' }])
    assert.equal(moved.length, 1)
    assert.match(moved[0], /category is "Layout"/)
})

console.log(`test-check-playground passed (${cases} cases)`)
