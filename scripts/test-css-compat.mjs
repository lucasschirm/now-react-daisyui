/**
 * Unit tests for the CSS rewrites in now.tailwind.mjs (wrapOperatorFallbacks and fixQuirksModeHover).
 * Run it with `pnpm test`.
 *
 * It is plain Node with no test framework. It exits non-zero on the first failing case.
 */
import assert from 'node:assert/strict'
import { fixQuirksModeHover, wrapOperatorFallbacks } from '../now.tailwind.mjs'

// [input, expected output]
const operatorCases = [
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

// [input, expected output]
const hoverCases = [
    // Wrapped: a :hover or :active that starts a compound selector (quirks-mode hover quirk).
    ['.a > *:hover', '.a > :where(*):hover'],
    ['.a :hover', '.a :where(*):hover'],
    ['.a:has(:hover)', '.a:has(:where(*):hover)'],
    ['{:active{', '{:where(*):active{'],
    ['.p *:hover', '.p :where(*):hover'],
    ['.p > :active', '.p > :where(*):active'],
    ['.p :hover:not(.x)', '.p :where(*):hover:not(.x)'],
    ['.p + :hover', '.p + :where(*):hover'],
    ['.p ~ :hover', '.p ~ :where(*):hover'],
    ['.p, :hover', '.p, :where(*):hover'],
    ['.hover-gallery:has(:hover) > :nth-child(1)', '.hover-gallery:has(:where(*):hover) > :nth-child(1)'],
    // Unchanged: :hover is part of a compound selector that already has a type, class, or & before it.
    ['.btn:hover', '.btn:hover'],
    ['&:hover', '&:hover'],
    ['a:hover', 'a:hover'],
    ['.a:not(.b):hover', '.a:not(.b):hover'],
    // Unchanged: media features. "(hover:hover)" has a word before the colon, and "(hover: hover)" has no ":hover".
    ['@media (hover:hover){.btn:hover{color:red}}', '@media (hover:hover){.btn:hover{color:red}}'],
    ['@media (hover: hover){.btn{color:red}}', '@media (hover: hover){.btn{color:red}}'],
    // Unchanged: never touch "::" (pseudo-elements), and a longer name is not :hover.
    ['{::active{', '{::active{'],
    ['.a :hovered', '.a :hovered'],
    // Combined minified line, as Tailwind emits it.
    [
        '.hover-gallery>*:hover{opacity:1}.hover-gallery:has(:hover)>:nth-child(1){display:none}@media (hover:hover){.btn:hover{color:red}}',
        '.hover-gallery>:where(*):hover{opacity:1}.hover-gallery:has(:where(*):hover)>:nth-child(1){display:none}@media (hover:hover){.btn:hover{color:red}}',
    ],
]

for (const [input, expected] of operatorCases) {
    assert.equal(wrapOperatorFallbacks(input), expected, `wrapOperatorFallbacks input: ${input}`)
}
for (const [input, expected] of hoverCases) {
    assert.equal(fixQuirksModeHover(input), expected, `fixQuirksModeHover input: ${input}`)
}

const total = operatorCases.length + hoverCases.length
console.log(`test-css-compat passed (${total} cases)`)
