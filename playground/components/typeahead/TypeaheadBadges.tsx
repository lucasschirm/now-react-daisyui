import { useEffect, useRef } from 'react'
import type { JSX } from 'react'
import { X } from 'lucide-react'

// The first badges of a closed multiple-mode field. More picks show as a +N count.
const MAX_BADGES = 2

// Owns the focus when the focused remove button removes its badge: the remove button at the same position takes focus, or
// the last one when the removed badge was last. With no badge left, onEmptied moves focus to the input. A mouse removal
// leaves the focus where it is, unless the pressed button had it.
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
    // The removal waiting for the consumer to drop the item from selected, which it may do later or never.
    const removalRef = useRef<{ index: number; key: string } | null>(null)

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
        const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []
        buttons[Math.min(removal.index, buttons.length - 1)]?.focus()
    }, [selected, getKey, onEmptied])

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
                            onClick={(event) => {
                                if (event.currentTarget === document.activeElement) removalRef.current = { index, key: getKey(item) }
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
