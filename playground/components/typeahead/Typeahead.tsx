import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, JSX, KeyboardEvent, MouseEvent } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { matchItems } from './match'
import TypeaheadBadges, { MAX_BADGES } from './TypeaheadBadges'
import TypeaheadOption from './TypeaheadOption'
import type { TypeaheadProps } from './types'
import { useDebouncedCallback } from './useDebouncedCallback'
import { useRequestState } from './useRequestState'
import { useScrollEnd } from './useScrollEnd'

export const DEFAULT_DEBOUNCE_MS = 500

// The field's width: a multiple-mode field is wider, for its badges.
const DROPDOWN_CLASS = {
    single: { closed: 'dropdown w-full sm:w-60', open: 'dropdown dropdown-open w-full sm:w-60' },
    multiple: { closed: 'dropdown w-full sm:w-96', open: 'dropdown dropdown-open w-full sm:w-96' },
}

const NONE: readonly never[] = []

// A combobox with a listbox popup (ARIA APG, list autocomplete). See docs/typeahead.md.
export default function Typeahead<T>(props: TypeaheadProps<T>): JSX.Element {
    const { label, listLabel, toggleLabel, placeholder, value, onValueChange, items, getKey, getLabel, lazy } = props
    const multiple = props.multiple === true
    const selected = props.multiple ? props.selected : NONE
    const selectedKeys = new Set(selected.map((item) => getKey(item)))
    const id = useId()
    const inputId = `${id}-input`
    const listId = `${id}-list`
    const selectedId = `${id}-selected`
    const inputRef = useRef<HTMLInputElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)
    const sentinelRef = useRef<HTMLLIElement>(null)
    const [open, setOpen] = useState(false)
    // Mirrors open for the handlers of one event: a chevron click on an unfocused field runs the focus handler and then
    // the click handler, and both would otherwise see open === false and open the popover twice.
    const openRef = useRef(false)
    // Set around a focus() that must not open the popover (after a removal, or Escape on the clear button).
    const quietFocusRef = useRef(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    // Multiple mode, list closed: every badge shows, not only the first two. Losing focus does not collapse them: the field
    // would shrink between a press and its release, and the click on a control below it would miss.
    const [expanded, setExpanded] = useState(false)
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
    const { shown, highlight } = lazy
        ? { shown: items, highlight: search.trim().toLowerCase() }
        : matchItems(items, search, getLabel, !multiple)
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
        setExpanded(false)
        if (lazy && reason !== 'typing') {
            requests.start('search')
            lazy.onPopoverOpened({ search, signal: requests.signal() })
        }
    }

    // Closing drops pending work: a debounced search would answer a popover nobody sees. In multiple mode it also clears
    // the search text; the selection stays.
    function closePopover() {
        openRef.current = false
        setOpen(false)
        setActiveIndex(-1)
        debounce.cancel()
        if (lazy) requests.cancel()
        if (props.multiple) clearSearch()
    }

    function clearSearch() {
        setFilter('')
        if (value !== '') onValueChange('')
    }

    function focusInputQuietly() {
        quietFocusRef.current = true
        inputRef.current?.focus()
        quietFocusRef.current = false
    }

    // A press on the field outside its buttons focuses the input and opens the list. Focus that is already there opens it
    // directly, because focusing it again fires no focus event. A press on the input keeps its default, which sets the caret.
    function onFieldMouseDown(event: MouseEvent<HTMLDivElement>) {
        const target = event.target
        if (target instanceof Element && target.closest('button')) return
        if (target !== inputRef.current) event.preventDefault()
        if (document.activeElement === inputRef.current) openPopover('toggle')
        else inputRef.current?.focus()
    }

    // Blur closes the popover only when focus leaves the whole field, so Shift+Tab from the input can reach the clear
    // button with the list still open.
    function onDropdownBlur(event: FocusEvent<HTMLDivElement>) {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        closePopover()
    }

    function loadNextPage() {
        if (!pagination || !hasMore || !openRef.current || requests.busy()) return
        requests.start('page')
        pagination.onScrollEnd({ search, page: pagination.page + 1, signal: requests.signal() })
    }

    function toggleItem(item: T) {
        if (!props.multiple) return
        const key = getKey(item)
        if (selectedKeys.has(key)) props.onSelectedChange(selected.filter((picked) => getKey(picked) !== key))
        else props.onSelectedChange([...selected, item])
    }

    function pick(item: T) {
        if (props.multiple) {
            toggleItem(item)
            // A mouse pick can deselect the last item while the clear button has focus. The button unmounts, and without
            // this no blur or Escape would close the list.
            inputRef.current?.focus()
            return
        }
        setFilter('')
        onValueChange(getLabel(item))
        props.onSelect?.(item)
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

    function clearSelection() {
        if (props.multiple) props.onSelectedChange([])
        inputRef.current?.focus()
    }

    function onClearKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        closePopover()
        focusInputQuietly()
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

    const countText = selected.length > 0 ? `${selected.length} selected` : ''
    const resultsText = loading ? 'Searching' : shown.length > 0 ? `${shown.length} results` : 'No matches'
    const badgesShown = multiple && !open && selected.length > 0
    const badgesExpanded = badgesShown && expanded && selected.length > MAX_BADGES
    const dropdownClass = DROPDOWN_CLASS[multiple ? 'multiple' : 'single'][open ? 'open' : 'closed']

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <label htmlFor={inputId} className="text-sm font-semibold">
                {label}
            </label>
            <div className={dropdownClass} onBlur={onDropdownBlur}>
                <div
                    // h-auto lets the field grow with the expanded badges; min-h-10 is the input's own height.
                    className={badgesExpanded ? 'input h-auto min-h-10 w-full py-2' : 'input w-full'}
                    onMouseDown={multiple ? onFieldMouseDown : undefined}>
                    {!badgesShown && <Search size={16} aria-hidden="true" className="opacity-60" />}
                    {multiple && open && selected.length > 0 && (
                        <span className="badge badge-soft shrink-0 gap-1 pr-1">
                            {selected.length} selected
                            <button
                                type="button"
                                aria-label="Clear selection"
                                className="btn btn-ghost btn-circle size-4 min-h-0 p-0"
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={clearSelection}
                                onKeyDown={onClearKeyDown}>
                                <X size={12} aria-hidden="true" />
                            </button>
                        </span>
                    )}
                    {multiple && !open && (
                        <TypeaheadBadges<T>
                            selected={selected}
                            getKey={getKey}
                            getLabel={getLabel}
                            onRemove={toggleItem}
                            onEmptied={focusInputQuietly}
                            expanded={badgesExpanded}
                            onExpandedChange={setExpanded}
                        />
                    )}
                    <input
                        ref={inputRef}
                        id={inputId}
                        type="text"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={showList}
                        aria-controls={showList ? listId : undefined}
                        aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
                        aria-describedby={selected.length > 0 ? selectedId : undefined}
                        autoComplete="off"
                        placeholder={badgesShown ? undefined : placeholder}
                        // w-0: the icon and the badges keep their width, and the input takes what is left.
                        className={multiple ? 'w-0 min-w-0 grow' : 'grow'}
                        value={value}
                        onChange={onInputChange}
                        onKeyDown={onKeyDown}
                        onFocus={() => {
                            if (!quietFocusRef.current) openPopover('focus')
                        }}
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
                        // Chromium makes a scroll container a tab stop. -1 lets Tab leave the field, which closes the list.
                        tabIndex={-1}
                        // tabIndex makes the panel focusable by a press (its padding or scrollbar), so focus is kept in the field.
                        onMouseDown={(event) => event.preventDefault()}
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
                                aria-multiselectable={multiple || undefined}
                                onMouseDown={onListMouseDown}
                            >
                                {shown.map((item, index) => {
                                    const itemLabel = getLabel(item)
                                    const picked = multiple ? selectedKeys.has(getKey(item)) : itemLabel === value
                                    return (
                                        <TypeaheadOption
                                            key={getKey(item)}
                                            id={`${id}-option-${index}`}
                                            index={index}
                                            label={itemLabel}
                                            highlight={highlight}
                                            active={index === active}
                                            selected={picked}
                                            tinted={multiple && picked && index !== active}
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
            {multiple && selected.length > 0 && (
                <span id={selectedId} className="sr-only">
                    Selected: {selected.map((item) => getLabel(item)).join(', ')}
                </span>
            )}
            <span className="sr-only" aria-live="polite">
                {open ? [countText, resultsText].filter((text) => text !== '').join(', ') : countText}
            </span>
        </div>
    )
}
