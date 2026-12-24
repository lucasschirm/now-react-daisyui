import { memo } from 'react'
import type { JSX } from 'react'
import { Check } from 'lucide-react'
import { splitMatch } from './match'

// One option row. Its props are primitives and it takes no callbacks (Typeahead handles picks on the <ul>), so memo
// skips every row whose label, highlight, active, selected or tinted state did not change: appending a page renders
// only the new rows, and moving the active option renders only the two rows involved.
const TypeaheadOption = memo(function TypeaheadOption({
    id,
    index,
    label,
    highlight,
    active,
    selected,
    tinted,
}: {
    id: string
    index: number
    label: string
    highlight: string
    active: boolean
    selected: boolean
    // A selected row in multiple mode: a background tint, so a picked row stands out while the list stays open.
    tinted: boolean
}): JSX.Element {
    const { before, match, after } = splitMatch(label, highlight)
    return (
        // The menu class styles the direct child of each li as the item, so the label is one span with the highlight
        // inside it; aria-label keeps the whole label in the announcement.
        <li id={id} role="option" aria-label={label} aria-selected={selected} data-index={index}>
            {/* menu-focus gives the active option the menu's own hover colour while focus stays in the input. */}
            <span
                className={
                    active
                        ? 'menu-focus flex justify-between'
                        : tinted
                          ? 'flex justify-between not-hover:bg-base-200'
                          : 'flex justify-between'
                }>
                {/* A flex item never shrinks below its min-content width, which for a file name with no space or hyphen is
                    the whole name. overflow-wrap: anywhere lowers that width by allowing a break inside the word, so a
                    long label wraps instead of scrolling the panel. */}
                <span className="wrap-anywhere">
                    {before}
                    {match && <span className="font-semibold">{match}</span>}
                    {after}
                </span>
                {selected && <Check size={16} aria-hidden="true" className="shrink-0" />}
            </span>
        </li>
    )
})

// Production builds minify function names; the e2e render counter (e2e/renderCounter.ts) finds rows by this name.
TypeaheadOption.displayName = 'TypeaheadOption'

export default TypeaheadOption
