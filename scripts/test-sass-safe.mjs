/**
 * Unit test for wrapOperatorFallbacks in now.tailwind.mjs. Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { wrapOperatorFallbacks } from '../now.tailwind.mjs'

// [input, expected output]
const cases = [
    // The real daisyUI 5.8.3 file-input rule that breaks the Sass plain-CSS parser.
    [
        'calc(var(--join-ss,var(--radius-field) - var(--border)))',
        'calc(var(--join-ss,calc(var(--radius-field) - var(--border))))',
    ],
    // Fallbacks without a top-level operator are left alone.
    ['var(--a,1px)', 'var(--a,1px)'],
    ['var(--a)', 'var(--a)'],
    // A unary minus is not an operator.
    ['var(--a, -1px)', 'var(--a, -1px)'],
    // A fallback that is already a single calc() is not wrapped again.
    ['var(--a,calc(1px - 2px))', 'var(--a,calc(1px - 2px))'],
    // Nested var(): the inner fallback is wrapped, the outer one is not.
    ['var(--a,var(--b,2px - 1px))', 'var(--a,var(--b,calc(2px - 1px)))'],
    // Several declarations in one string.
    ['x:var(--a,1px + 2px);y:var(--b,3px)', 'x:var(--a,calc(1px + 2px));y:var(--b,3px)'],
    // Operator next to a nested var() at the top level of the fallback.
    ['var(--a,var(--b) * 2)', 'var(--a,calc(var(--b) * 2))'],
    // Text without var() is returned unchanged.
    ['.btn{color:red;margin:0 -1px}', '.btn{color:red;margin:0 -1px}'],
]

for (const [input, expected] of cases) {
    assert.equal(wrapOperatorFallbacks(input), expected, `input: ${input}`)
}

console.log(`test-sass-safe passed (${cases.length} cases)`)
