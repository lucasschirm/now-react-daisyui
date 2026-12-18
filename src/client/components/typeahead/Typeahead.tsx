import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, JSX, KeyboardEvent, MouseEvent } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { matchItems } from './match'
import TypeaheadOption from './TypeaheadOption'
import type { TypeaheadProps } from './types'
import { useDebouncedCallback } from './useDebouncedCallback'
import { useRequestState } from './useRequestState'
import { useScrollEnd } from './useScrollEnd'

export const DEFAULT_DEBOUNCE_MS = 500

// A combobox with a listbox popup (ARIA APG, list autocomplete). See docs/typeahead.md.
export default function Typeahead<T>({
    label,
    listLabel,
    toggleLabel,
    placeholder,
    value,
    onValueChange,
    items,
    getKey,
    getLabel,
    onSelect,
    lazy,
}: TypeaheadProps<T>): JSX.Element {
    const id = useId()
    const inputId = `${id}-input`
    const listId = `${id}-list`
    const inputRef = useRef<HTMLInputElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)
    const sentinelRef = useRef<HTMLLIElement>(null)
    const [open, setOpen] = useState(false)
    // Mirrors open for the handlers of one event: a chevron click on an unfocused field runs the focus handler and then
    // the click handler, and both would otherwise see open === false and open the popover twice.
    const openRef = useRef(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    // The text the user typed, kept apart from value (the field's text). After a pick, or a value the page set, the two
    // differ and the list browses with no filter, instead of narrowing to the selected label.
    const [filter, setFilter] = useState('')
    const search = filter === value ? filter : ''

    const requests = useRequestState(items, lazy?.loading)
    const debounce = useDebouncedCallback(
        (text) => lazy?.onSearch({ search: text, signal: requests.signal() }),
        lazy?.debounceMs ?? DEFAULT_DEBOUNCE_MS
    )

    // Lazy mode shows the items as given; the consumer already searched for the text.
    const { shown, highlight } = lazy ? { shown: items, highlight: search.trim().toLowerCase() } : matchItems(items, search, getLabel)
    const loading = open && requests.loading
    const showList = open && !loading && shown.length > 0
    const active = showList && activeIndex < shown.length ? activeIndex : -1
    const pagination = lazy?.pagination
    // After a failed request (lazy.loading === false) nothing loads more on its own until the next search or open.
    const hasMore = pagination !== undefined && pagination.page < pagination.totalPages && lazy?.loading !== false

    useScrollEnd(panelRef, sentinelRef, showList && hasMore && !requests.loadingMore, loadNextPage, shown.length)

    useEffect(() => {
        if (active < 0) return
        document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' })
    }, [active, id])

    // Typing opens the popover too, but its search goes through the debounce instead of onPopoverOpened.
    function openPopover(reason: 'focus' | 'toggle' | 'keyboard' | 'typing') {
        if (openRef.current) return
        openRef.current = true
        setOpen(true)
        if (lazy && reason !== 'typing') {
            requests.start('search')
            lazy.onPopoverOpened({ search, signal: requests.signal() })
        }
    }

    // Closing drops pending work: a debounced search would answer a popover nobody sees.
    function closePopover() {
        openRef.current = false
        setOpen(false)
        setActiveIndex(-1)
        debounce.cancel()
        if (lazy) requests.cancel()
    }

    function loadNextPage() {
        if (!pagination || !hasMore || !openRef.current || requests.busy()) return
        requests.start('page')
        pagination.onScrollEnd({ search, page: pagination.page + 1, signal: requests.signal() })
    }

    function pick(item: T) {
        setFilter('')
        onValueChange(getLabel(item))
        onSelect?.(item)
        closePopover()
    }

    function onInputChange(event: ChangeEvent<HTMLInputElement>) {
        setFilter(event.target.value)
        onValueChange(event.target.value)
        openPopover('typing')
        setActiveIndex(-1)
        if (lazy) {
            requests.start('search')
            debounce.schedule(event.target.value)
        }
    }

    function moveActive(event: KeyboardEvent<HTMLInputElement>, down: boolean) {
        if (shown.length === 0) return
        const last = shown.length - 1
        // With pages still to load, the last loaded option stays active; scrolling it into view loads the next page.
        if (down && active === last && hasMore) {
            event.preventDefault()
            return
        }
        if (active === -1) setActiveIndex(down ? 0 : last)
        else setActiveIndex(down ? (active + 1) % shown.length : (active - 1 + shown.length) % shown.length)
        event.preventDefault()
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown' && event.altKey) {
            event.preventDefault()
            openPopover('keyboard')
        } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && lazy && !openRef.current) {
            // The lazy list is about to load, so there is no option to move to yet.
            event.preventDefault()
            openPopover('keyboard')
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            openPopover('keyboard')
            moveActive(event, event.key === 'ArrowDown')
        } else if ((event.key === 'Home' || event.key === 'End') && open && shown.length > 0) {
            event.preventDefault()
            setActiveIndex(event.key === 'Home' ? 0 : shown.length - 1)
        } else if (event.key === 'Enter' && active >= 0) {
            event.preventDefault()
            pick(shown[active])
        } else if (event.key === 'Escape') {
            if (open) {
                event.preventDefault()
                event.stopPropagation()
                closePopover()
            } else if (value) {
                event.preventDefault()
                setFilter('')
                onValueChange('')
            }
        }
    }

    // One handler for every row, so the memoized rows take no callbacks.
    function onListMouseDown(event: MouseEvent<HTMLUListElement>) {
        // Keeps focus in the input for any press in the list, the loading row included.
        event.preventDefault()
        const option = (event.target as Element).closest('li[role="option"]')
        if (!(option instanceof HTMLElement)) return
        const item = shown[Number(option.dataset.index)]
        if (item !== undefined) pick(item)
    }

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <label htmlFor={inputId} className="text-sm font-semibold">
                {label}
            </label>
            <div className={open ? 'dropdown dropdown-open w-full sm:w-60' : 'dropdown w-full sm:w-60'}>
                <div className="input w-full">
                    <Search size={16} aria-hidden="true" className="opacity-60" />
                    <input
                        ref={inputRef}
                        id={inputId}
                        type="text"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={showList}
                        aria-controls={showList ? listId : undefined}
                        aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
                        autoComplete="off"
                        placeholder={placeholder}
                        className="grow"
                        value={value}
                        onChange={onInputChange}
                        onKeyDown={onKeyDown}
                        onFocus={() => openPopover('focus')}
                        onBlur={closePopover}
                    />
                    <button
                        type="button"
                        tabIndex={-1}
                        aria-label={toggleLabel}
                        aria-expanded={showList}
                        aria-controls={showList ? listId : undefined}
                        className="btn btn-ghost btn-xs btn-square"
                        // Keeps focus in the input, so the blur that closes the list does not run before the click.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                            // Read before focusing: focusing an unfocused field opens the popover through onFocus.
                            const wasOpen = openRef.current
                            inputRef.current?.focus()
                            if (wasOpen) closePopover()
                            else openPopover('toggle')
                            setActiveIndex(-1)
                        }}
                    >
                        <ChevronDown size={16} aria-hidden="true" />
                    </button>
                </div>
                {open && (
                    <div
                        ref={panelRef}
                        className="dropdown-content menu left-0 top-full z-10 mt-1.5 w-full max-h-64 flex-nowrap overflow-y-auto rounded-box bg-base-100 p-2 shadow">
                        {loading ? (
                            <div className="flex items-center gap-2 px-3 py-2 text-base-content/70">
                                <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                                Searching…
                            </div>
                        ) : shown.length > 0 ? (
                            <ul
                                id={listId}
                                role="listbox"
                                aria-label={listLabel}
                                aria-busy={requests.loadingMore}
                                onMouseDown={onListMouseDown}
                            >
                                {shown.map((item, index) => {
                                    const itemLabel = getLabel(item)
                                    return (
                                        <TypeaheadOption
                                            key={getKey(item)}
                                            id={`${id}-option-${index}`}
                                            index={index}
                                            label={itemLabel}
                                            highlight={highlight}
                                            active={index === active}
                                            selected={itemLabel === value}
                                        />
                                    )
                                })}
                                {hasMore && (
                                    // The sentinel: reaching it loads the next page at once, so it always reads as loading.
                                    // menu-title keeps the menu's item hover off it.
                                    <li ref={sentinelRef} role="presentation" className="menu-title font-normal text-base-content/70">
                                        <span className="flex items-center gap-2">
                                            <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                                            Loading more…
                                        </span>
                                    </li>
                                )}
                            </ul>
                        ) : (
                            <div className="px-3 py-2 text-base-content/60">No matches</div>
                        )}
                    </div>
                )}
            </div>
            <span className="sr-only" aria-live="polite">
                {open && (loading ? 'Searching' : shown.length > 0 ? `${shown.length} results` : 'No matches')}
            </span>
        </div>
    )
}
