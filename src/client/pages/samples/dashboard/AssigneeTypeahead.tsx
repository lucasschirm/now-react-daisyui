import { useId, useState } from 'react'
import type { ChangeEvent, JSX, KeyboardEvent } from 'react'
import { Search } from 'lucide-react'

// The "Assigned to" combobox. It suggests names that start with the typed text; typing also filters the table.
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
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)

    const query = value.trim().toLowerCase()
    const matches = query ? names.filter((name) => name.toLowerCase().startsWith(query) && name.toLowerCase() !== query) : []
    const showList = open && matches.length > 0
    const active = showList && activeIndex < matches.length ? activeIndex : -1

    function optionId(index: number): string {
        return `${id}-option-${index}`
    }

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

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (matches.length === 0) return
            event.preventDefault()
            setOpen(true)
            const last = matches.length - 1
            if (active === -1) setActiveIndex(event.key === 'ArrowDown' ? 0 : last)
            else setActiveIndex(event.key === 'ArrowDown' ? (active + 1) % matches.length : (active - 1 + matches.length) % matches.length)
        } else if (event.key === 'Enter' && active >= 0) {
            event.preventDefault()
            pick(matches[active])
        } else if (event.key === 'Escape' && showList) {
            event.preventDefault()
            event.stopPropagation()
            setOpen(false)
            setActiveIndex(-1)
        }
    }

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto">
            <label htmlFor={inputId} className="text-sm font-semibold">
                Assigned to
            </label>
            <div className={showList ? 'dropdown dropdown-open w-full sm:w-60' : 'dropdown w-full sm:w-60'}>
                <label className="input w-full">
                    <Search size={16} aria-hidden="true" className="opacity-60" />
                    <input
                        id={inputId}
                        type="text"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={showList}
                        aria-controls={listId}
                        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
                        autoComplete="off"
                        placeholder="Type a name"
                        value={value}
                        onChange={onInputChange}
                        onKeyDown={onKeyDown}
                        onFocus={() => setOpen(true)}
                        onBlur={() => setOpen(false)}
                    />
                </label>
                {showList && (
                    <ul
                        id={listId}
                        role="listbox"
                        aria-label="Matching people"
                        className="menu dropdown-content left-0 top-full z-10 mt-1.5 w-60 rounded-box bg-base-100 p-2 shadow"
                    >
                        {matches.map((name, index) => (
                            <li
                                key={name}
                                id={optionId(index)}
                                role="option"
                                // The menu class makes the typed-part spans flex items, and their name would read "Pr iya".
                                aria-label={name}
                                aria-selected={index === active}
                                className={index === active ? 'rounded-field bg-base-200' : 'rounded-field'}
                                onMouseDown={(event) => {
                                    // Keeps focus in the input, so the blur that closes the list does not run first.
                                    event.preventDefault()
                                    pick(name)
                                }}
                            >
                                <span className="cursor-pointer px-2 py-1.5">
                                    <span className="font-semibold">{name.slice(0, query.length)}</span>
                                    {name.slice(query.length)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
