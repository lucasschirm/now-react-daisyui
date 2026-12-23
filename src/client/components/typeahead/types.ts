// Public props of the Typeahead combobox. See docs/typeahead.md.

// What a lazy callback receives: the search, which is the text the user typed, or empty after a pick or a value the page
// set (docs/typeahead.md, "The filter is not the value"), and a signal that aborts when the user moves on (a new
// keystroke, a new request, or closing the popover), so the consumer can cancel or ignore the response.
export type TypeaheadRequest = { search: string; signal: AbortSignal }

// Infinite scroll for a lazy Typeahead. Reaching the end of the list calls onScrollEnd for page + 1 while
// page < totalPages; the consumer appends that page to items (a new array) and updates page.
export type TypeaheadPagination = {
    // The 1-based page the items currently end with.
    page: number
    totalPages: number
    onScrollEnd: (request: TypeaheadRequest & { page: number }) => void
}

// Lazy mode: the Typeahead does no request and no filtering. It reports intent through the callbacks, shows its loading
// state until the items prop changes to a new array, and then shows the items as given.
export type TypeaheadLazy = {
    // Called with the text once typing stops for debounceMs.
    onSearch: (request: TypeaheadRequest) => void
    // Called with the search (the typed text, or empty after a pick or a value the page set) whenever the user opens the
    // popover by focus, the chevron or the arrow keys. Opening by typing calls onSearch instead.
    onPopoverOpened: (request: TypeaheadRequest) => void
    // Default 500.
    debounceMs?: number
    // Overrides the inferred loading state, e.g. false after a failed request.
    loading?: boolean
    pagination?: TypeaheadPagination
}

type TypeaheadBaseProps<T> = {
    // The visible <label>.
    label: string
    // The listbox's accessible name, e.g. 'Matching people'.
    listLabel: string
    // The chevron button's accessible name, e.g. 'Show people'.
    toggleLabel: string
    placeholder?: string
    // The input text (controlled). Store the text from onValueChange unchanged: a value that differs from what the user
    // typed reads as set by the page, so reopening and the next page then use an empty search. In multiple mode this is
    // only the search text; the selection is `selected`.
    value: string
    onValueChange: (text: string) => void
    items: readonly T[]
    getKey: (item: T) => string
    getLabel: (item: T) => string
    // Set = lazy mode.
    lazy?: TypeaheadLazy
}

type TypeaheadSingleProps<T> = {
    multiple?: false
    // Called after onValueChange(getLabel(item)) when an option is picked.
    onSelect?: (item: T) => void
}

type TypeaheadMultipleProps<T> = {
    multiple: true
    // The picked items, matched by getKey (never by label: db_image names repeat).
    selected: readonly T[]
    // Receives a new array; a new pick goes last.
    onSelectedChange: (selected: readonly T[]) => void
}

export type TypeaheadProps<T> = TypeaheadBaseProps<T> & (TypeaheadSingleProps<T> | TypeaheadMultipleProps<T>)
