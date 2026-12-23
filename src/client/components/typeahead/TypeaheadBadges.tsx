import { useEffect, useRef } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import { X } from 'lucide-react'

// The badges of a closed multiple-mode field. More picks show as a +N button, which expands the field to every badge.
export const MAX_BADGES = 2

// Owns the focus when a removal unmounts the focused button (the remove button itself, or +N and Show less once two badges
// are left): the remove button at the same position takes focus, or the last one. With no badge left, onEmptied moves focus
// to the input. Any other removal leaves the focus where it is. Expanding focuses the first badge it reveals.
export default function TypeaheadBadges<T>({
    selected,
    getKey,
    getLabel,
    onRemove,
    onEmptied,
    expanded,
    onExpandedChange,
}: {
    selected: readonly T[]
    getKey: (item: T) => string
    getLabel: (item: T) => string
    onRemove: (item: T) => void
    onEmptied: () => void
    expanded: boolean
    onExpandedChange: (expanded: boolean) => void
}): JSX.Element {
    const containerRef = useRef<HTMLSpanElement>(null)
    // The removal waiting for the consumer to drop the item from selected, which it may do later or never.
    const removalRef = useRef<{ index: number; key: string } | null>(null)
    const moreRef = useRef<HTMLButtonElement>(null)
    // Set when a control here changes expanded: that control unmounts, so the focus has to move.
    const toggledRef = useRef(false)

    function focusRemoveButton(index: number) {
        const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove]') ?? []
        buttons[Math.min(index, buttons.length - 1)]?.focus()
    }

    useEffect(() => {
        const removal = removalRef.current
        if (removal === null || selected.some((item) => getKey(item) === removal.key)) return
        removalRef.current = null
        // The unmounted button leaves the focus on the body. Anywhere else, the user has moved on.
        if (document.activeElement !== document.body) return
        if (selected.length === 0) {
            onEmptied()
            return
        }
        focusRemoveButton(removal.index)
    }, [selected, getKey, onEmptied])

    useEffect(() => {
        if (!toggledRef.current) return
        toggledRef.current = false
        if (expanded) focusRemoveButton(MAX_BADGES)
        else moreRef.current?.focus()
    }, [expanded])

    function toggleExpanded(next: boolean) {
        toggledRef.current = true
        onExpandedChange(next)
    }

    function onKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
        // Holding Enter on +N would go on to press the remove button that takes the focus.
        if (event.key === 'Enter' && event.repeat) event.preventDefault()
        if (event.key !== 'Escape' || !expanded) return
        event.preventDefault()
        event.stopPropagation()
        toggleExpanded(false)
    }

    const hasMore = selected.length > MAX_BADGES
    const shown = expanded ? selected : selected.slice(0, MAX_BADGES)

    return (
        <span
            ref={containerRef}
            className={
                selected.length === 0
                    ? 'hidden'
                    : expanded
                      ? // -m-1 p-1 keeps the focus outlines inside the scroll box.
                        '-m-1 flex max-h-40 min-w-0 flex-wrap items-center gap-2 overflow-y-auto p-1'
                      : 'flex min-w-0 items-center gap-2'
            }
            onKeyDown={onKeyDown}
            // A press that misses a remove button must not open the list, which would collapse the badges.
            onMouseDown={
                expanded
                    ? (event) => {
                          event.preventDefault()
                          event.stopPropagation()
                      }
                    : undefined
            }>
            {shown.map((item, index) => {
                const label = getLabel(item)
                return (
                    // shrink undoes daisyUI's flex-shrink: 0 on .badge, so long names truncate instead of pushing under the chevron.
                    <span key={getKey(item)} className={
                            expanded ? 'badge badge-soft min-w-0 max-w-full shrink gap-1 pr-1' : 'badge badge-soft min-w-0 max-w-34 shrink gap-1 pr-1'
                        }>
                        <span className="truncate">{label}</span>
                        <button
                            type="button"
                            data-remove
                            aria-label={`Remove ${label}`}
                            className="btn btn-ghost btn-circle size-4 min-h-0 p-0"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={(event) => {
                                const focused = document.activeElement
                                const onToggle = containerRef.current?.contains(focused) && !focused?.matches('[data-remove]')
                                if (event.currentTarget === focused || onToggle) removalRef.current = { index, key: getKey(item) }
                                onRemove(item)
                            }}>
                            <X size={12} aria-hidden="true" />
                        </button>
                    </span>
                )
            })}
            {hasMore && !expanded && (
                <button
                    ref={moreRef}
                    type="button"
                    aria-label={`+${selected.length - MAX_BADGES}, show all selected`}
                    aria-expanded={false}
                    className="badge badge-ghost shrink-0 cursor-pointer"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => toggleExpanded(true)}>
                    +{selected.length - MAX_BADGES}
                </button>
            )}
            {hasMore && expanded && (
                <button
                    type="button"
                    aria-expanded={true}
                    className="badge badge-ghost shrink-0 cursor-pointer"
                    onClick={() => toggleExpanded(false)}>
                    Show less
                </button>
            )}
        </span>
    )
}
