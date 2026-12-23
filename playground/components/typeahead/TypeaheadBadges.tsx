import { useLayoutEffect, useRef } from 'react'
import type { JSX } from 'react'
import { X } from 'lucide-react'

// The first badges of a closed multiple-mode field. More picks show as a +N count.
const MAX_BADGES = 2

// Owns the focus when a badge is removed from the keyboard: the remove button at the same position takes focus, or the
// last one when the removed badge was last. With no badge left, onEmptied moves focus to the input. A mouse removal never
// moves focus, because the focus was not on a badge.
export default function TypeaheadBadges<T>({
    selected,
    getKey,
    getLabel,
    onRemove,
    onEmptied,
}: {
    selected: readonly T[]
    getKey: (item: T) => string
    getLabel: (item: T) => string
    onRemove: (item: T) => void
    onEmptied: () => void
}): JSX.Element {
    const containerRef = useRef<HTMLSpanElement>(null)
    // The removal waiting for the consumer's new selection. Renders before it arrives keep the same array and are skipped.
    const removalRef = useRef<{ index: number; from: readonly T[] } | null>(null)

    useLayoutEffect(() => {
        const removal = removalRef.current
        if (removal === null || removal.from === selected) return
        removalRef.current = null
        if (selected.length === 0) {
            onEmptied()
            return
        }
        const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []
        buttons[Math.min(removal.index, buttons.length - 1)]?.focus()
    }, [selected, onEmptied])

    const shown = selected.slice(0, MAX_BADGES)
    const overflow = selected.length - shown.length

    return (
        <span ref={containerRef} className={selected.length > 0 ? 'flex min-w-0 items-center gap-2' : 'hidden'}>
            {shown.map((item, index) => {
                const label = getLabel(item)
                return (
                    // shrink undoes daisyUI's flex-shrink: 0 on .badge, so long names truncate instead of pushing under the chevron.
                    <span key={getKey(item)} className="badge badge-soft min-w-0 max-w-34 shrink gap-1 pr-1">
                        <span className="truncate">{label}</span>
                        <button
                            type="button"
                            aria-label={`Remove ${label}`}
                            className="btn btn-ghost btn-circle size-4 min-h-0 p-0"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                                if (containerRef.current?.contains(document.activeElement)) removalRef.current = { index, from: selected }
                                onRemove(item)
                            }}>
                            <X size={12} aria-hidden="true" />
                        </button>
                    </span>
                )
            })}
            {overflow > 0 && <span className="badge badge-ghost shrink-0">+{overflow}</span>}
        </span>
    )
}
