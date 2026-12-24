/**
 * Unit tests for the comparisons in scripts/playground-inventory.mjs. Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { compareInventories, compareMirrors, compareTemplates, uncopiedSampleFiles, unregisteredCopies } from './playground-inventory.mjs'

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

const dashboard = { slug: 'dashboard', name: 'Dashboard', subtitle: 'Incidents' }

check('templates in sync give no problems', () => {
    assert.deepEqual(compareTemplates([dashboard], [{ ...dashboard }]), [])
})

check('a sample page missing from the templates is reported once, by slug', () => {
    const problems = compareTemplates([dashboard], [])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"dashboard".*missing/)
})

check('a template with no sample page is reported, by slug', () => {
    const problems = compareTemplates([], [dashboard])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /"dashboard".*no sample page/)
})

check('a template name or subtitle mismatch is reported', () => {
    const problems = compareTemplates([dashboard], [{ ...dashboard, name: 'Board', subtitle: 'Old' }])
    assert.equal(problems.length, 2)
    assert.match(problems[0], /name is "Board"/)
    assert.match(problems[1], /subtitle is "Old"/)
})

check('a repeated template is reported', () => {
    const problems = compareTemplates([dashboard], [dashboard, dashboard])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /more than once/)
})

check('templates in another order are reported', () => {
    const other = { slug: 'other', name: 'Other' }
    const problems = compareTemplates([dashboard, other], [other, dashboard])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /order other, dashboard/)
})

check('a sample page file with no copy is reported, and a copied one is not', () => {
    const copied = 'src/client/pages/samples/dashboard/badges.ts'
    const problems = uncopiedSampleFiles([copied, 'src/client/pages/samples/dashboard/new.ts'], [{ copy: 'x', source: copied }])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /new\.ts/)
})

check('a template fill flag that is true only in the showcase is reported', () => {
    const problems = compareTemplates([{ ...dashboard, fill: true }], [dashboard])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /fill is false in the playground but true in the showcase/)
})

check('a template fill flag that is true only in the playground is reported', () => {
    const problems = compareTemplates([dashboard], [{ ...dashboard, fill: true }])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /fill is true in the playground but false in the showcase/)
})

check('fill false on one side and absent on the other gives no problem', () => {
    assert.deepEqual(compareTemplates([{ ...dashboard, fill: false }], [dashboard]), [])
    assert.deepEqual(compareTemplates([dashboard], [{ ...dashboard, fill: false }]), [])
})

const copyPath = 'playground/components/typeahead/match.ts'
const sourcePath = 'src/client/components/typeahead/match.ts'

check('identical mirror gives no problems', () => {
    const entry = { copy: copyPath, source: sourcePath, copyText: 'export const a = 1\n', sourceText: 'export const a = 1\n' }
    assert.deepEqual(compareMirrors([entry]), [])
})

check('a mirror whose text differs is reported, naming both paths and the fix', () => {
    const entry = { copy: copyPath, source: sourcePath, copyText: 'export const a = 1\n', sourceText: 'export const a = 2\n' }
    const problems = compareMirrors([entry])
    assert.equal(problems.length, 1)
    assert.match(problems[0], new RegExp(copyPath.replace(/[.\/]/g, '\\$&')))
    assert.match(problems[0], new RegExp(sourcePath.replace(/[.\/]/g, '\\$&')))
    assert.match(problems[0], /copy the source over the copy verbatim/)
})

check('a difference in whitespace alone is reported (byte comparison)', () => {
    const entry = { copy: copyPath, source: sourcePath, copyText: 'a\n', sourceText: 'a \n' }
    assert.equal(compareMirrors([entry]).length, 1)
})

check('a missing copy is reported, naming the copy and its source', () => {
    const entry = { copy: copyPath, source: sourcePath, copyText: null, sourceText: 'x' }
    const problems = compareMirrors([entry])
    assert.equal(problems.length, 1)
    assert.match(problems[0], /copy/)
    assert.match(problems[0], new RegExp(copyPath.replace(/[.\/]/g, '\\$&')))
    assert.match(problems[0], /missing/)
})

check('a missing source is reported, naming the source and asking for mirrors.json and the copy to be updated', () => {
    const entry = { copy: copyPath, source: sourcePath, copyText: 'x', sourceText: null }
    const problems = compareMirrors([entry])
    assert.equal(problems.length, 1)
    assert.match(problems[0], new RegExp(sourcePath.replace(/[.\/]/g, '\\$&')))
    assert.match(problems[0], /moved or deleted/)
    assert.match(problems[0], /mirrors\.json/)
})

check('a file under playground/components/<folder>/ with no mirrors.json entry is reported, naming the file', () => {
    const entries = [{ copy: copyPath, source: sourcePath, copyText: 'x', sourceText: 'x' }]
    const problems = unregisteredCopies(
        [copyPath, 'playground/components/typeahead/extra.ts'],
        entries,
    )
    assert.equal(problems.length, 1)
    assert.match(problems[0], /playground\/components\/typeahead\/extra\.ts/)
})

check('every registered helper copy is accepted, with no problems when all are registered', () => {
    const entries = [{ copy: copyPath, source: sourcePath, copyText: 'x', sourceText: 'x' }]
    assert.deepEqual(unregisteredCopies([copyPath], entries), [])
})

console.log(`test-check-playground passed (${cases} cases)`)
