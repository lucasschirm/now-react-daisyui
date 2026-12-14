import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, JSX, KeyboardEvent } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'

// The "Assigned to" control: a combobox with a listbox popup (ARIA APG, list autocomplete). Its text also filters the table.
// Empty text, or text that is exactly a name, lists everyone; any other text lists the names that contain it.
export default function AssigneeTypeahead({
    names,
    value,
    onChange,
}: {
    names: string[]
    value: string
    onChange: (query: string) => void
}): JSX.Element {
    const id = useId()
    const inputId = `${id}-input`
    const listId = `${id}-list`
    const inputRef = useRef<HTMLInputElement>(null)
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)

    const filter = value.trim().toLowerCase()
    const showAll = filter === '' || names.some((name) => name.toLowerCase() === filter)
    const shown = showAll ? names : names.filter((name) => name.toLowerCase().includes(filter))
    const showList = open && shown.length > 0
    const active = open && activeIndex < shown.length ? activeIndex : -1
    const highlight = showAll ? '' : filter

    useEffect(() => {
        if (active < 0) return
        document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' })
    }, [active, id])

    function pick(name: string) {
        onChange(name)
        setOpen(false)
        setActiveIndex(-1)
    }

    function onInputChange(event: ChangeEvent<HTMLInputElement>) {
        onChange(event.target.value)
        setOpen(true)
        setActiveIndex(-1)
    }

    function moveActive(event: KeyboardEvent<HTMLInputElement>, down: boolean) {
        if (shown.length === 0) return
        const last = shown.length - 1
        if (active === -1) setActiveIndex(down ? 0 : last)
        else setActiveIndex(down ? (active + 1) % shown.length : (active - 1 + shown.length) % shown.length)
        event.preventDefault()
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown' && event.altKey) {
            event.preventDefault()
            setOpen(true)
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            setOpen(true)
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
                setOpen(false)
                setActiveIndex(-1)
            } else if (value) {
                event.preventDefault()
                onChange('')
            }
        }
    }

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <label htmlFor={inputId} className="text-sm font-semibold">
                Assigned to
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
                        placeholder="Type or pick a name"
                        className="grow"
                        value={value}
                        onChange={onInputChange}
                        onKeyDown={onKeyDown}
                        onFocus={() => setOpen(true)}
                        onBlur={() => {
                            setOpen(false)
                            setActiveIndex(-1)
                        }}
                    />
                    <button
                        type="button"
                        tabIndex={-1}
                        aria-label="Show people"
                        aria-expanded={showList}
                        aria-controls={showList ? listId : undefined}
                        className="btn btn-ghost btn-xs btn-square"
                        // Keeps focus in the input, so the blur that closes the list does not run before the click.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                            inputRef.current?.focus()
                            setOpen(!open)
                            setActiveIndex(-1)
                        }}
                    >
                        <ChevronDown size={16} aria-hidden="true" />
                    </button>
                </div>
                {open && (
                    <div className="dropdown-content menu left-0 top-full z-10 mt-1.5 w-full max-h-64 flex-nowrap overflow-y-auto rounded-box bg-base-100 p-2 shadow">
                        {shown.length > 0 ? (
                            <ul id={listId} role="listbox" aria-label="Matching people">
                                {shown.map((name, index) => {
                                    const matchAt = highlight ? name.toLowerCase().indexOf(highlight) : -1
                                    const before = matchAt >= 0 ? name.slice(0, matchAt) : name
                                    const match = matchAt >= 0 ? name.slice(matchAt, matchAt + highlight.length) : ''
                                    const after = matchAt >= 0 ? name.slice(matchAt + highlight.length) : ''
                                    return (
                                        <li
                                            key={name}
                                            id={`${id}-option-${index}`}
                                            role="option"
                                            // The menu class makes the direct children of each li flex items, so the name is one span with
                                            // the highlight inside it; aria-label keeps the whole name in the announcement.
                                            aria-label={name}
                                            aria-selected={name === value}
                                            className={index === active ? 'rounded-field bg-base-200' : 'rounded-field'}
                                            onMouseDown={(event) => {
                                                event.preventDefault()
                                                pick(name)
                                            }}
                                        >
                                            <span className="flex cursor-pointer items-center justify-between gap-2 px-2 py-1.5">
                                                <span>
                                                    {before}
                                                    {match && <span className="font-semibold">{match}</span>}
                                                    {after}
                                                </span>
                                                {name === value && <Check size={16} aria-hidden="true" />}
                                            </span>
                                        </li>
                                    )
                                })}
                            </ul>
                        ) : (
                            <div className="px-3 py-2 text-base-content/60">No matches</div>
                        )}
                    </div>
                )}
            </div>
            <span className="sr-only" aria-live="polite">
                {open && (shown.length > 0 ? `${shown.length} people` : 'No matches')}
            </span>
        </div>
    )
}
