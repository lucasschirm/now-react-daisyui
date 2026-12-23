#!/usr/bin/env node
/**
 * test-typeahead-match - unit tests for the Typeahead's local filter rule (src/client/components/typeahead/match.ts).
 *
 * No showcase page uses local multiple mode, so the browser suite cannot cover exactLabelBrowses. Node strips the
 * types from match.ts, so it is imported as it is. Run by `pnpm test`. See docs/typeahead.md.
 */
import assert from 'node:assert/strict'
import { matchItems } from '../src/client/components/typeahead/match.ts'

const names = ['Ann', 'Anna', 'Bob']
const match = (text, exactLabelBrowses) => matchItems(names, text, (name) => name, exactLabelBrowses)

const cases = [
    ['empty text lists everything', match(''), { shown: names, highlight: '' }],
    ['text filters without case and highlights', match('AN'), { shown: ['Ann', 'Anna'], highlight: 'an' }],
    ['single mode: text that is one label lists everything', match('ann'), { shown: names, highlight: '' }],
    ['multiple mode: text that is one label still filters', match('bob', false), { shown: ['Bob'], highlight: 'bob' }],
    ['multiple mode: empty text lists everything', match('', false), { shown: names, highlight: '' }],
    ['no match lists nothing', match('zzz', false), { shown: [], highlight: 'zzz' }],
]

for (const [name, actual, expected] of cases) assert.deepEqual(actual, expected, name)
console.log(`test-typeahead-match passed (${cases.length} cases)`)
