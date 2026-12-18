import { useState } from 'react'
import type { JSX } from 'react'
import Typeahead from './typeahead/Typeahead'
import type { TypeaheadRequest } from './typeahead/types'
import { searchImages, type DbImage, type DbImagePage } from './typeahead/imageTable'
import { wait } from './typeahead/wait'
import type { PlaygroundComponent } from '../registry'

const PAGE_SIZE = 20

function isAbort(error: unknown): boolean {
    return error instanceof DOMException && error.name === 'AbortError'
}

// One lazy Typeahead and the consumer code around it: it keeps the items, reads db_image when the Typeahead asks, and
// logs each call so the page (and the e2e suite) shows what the component requested. delayMs waits before each first-page
// request, like a slow server, empty answers with no rows instead of reading db_image, and initialText is the text the
// field starts with.
function LazyImageDemo({
    sectionId,
    label,
    debounceMs,
    paged = false,
    delayMs = 0,
    empty = false,
    initialText = '',
}: {
    sectionId: string
    label: string
    debounceMs?: number
    paged?: boolean
    delayMs?: number
    empty?: boolean
    initialText?: string
}): JSX.Element {
    const [text, setText] = useState(initialText)
    const [items, setItems] = useState<DbImage[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [failed, setFailed] = useState(false)
    const [requestLog, setRequestLog] = useState<string[]>([])

    function addLog(entry: string) {
        setRequestLog((entries) => [...entries, entry])
    }

    async function fetchFirstPage(search: string, signal: AbortSignal): Promise<DbImagePage> {
        if (delayMs > 0) await wait(delayMs, signal)
        if (empty) return { items: [], page: 1, totalPages: 1 }
        return searchImages({ search, page: 1, pageSize: PAGE_SIZE, signal })
    }

    // Each request clears the last failure, so the Typeahead infers its loading state again.
    function loadFirstPage({ search, signal }: TypeaheadRequest) {
        setFailed(false)
        fetchFirstPage(search, signal)
            .then((result) => {
                setItems(result.items)
                setPage(result.page)
                setTotalPages(result.totalPages)
            })
            .catch((error: unknown) => {
                if (!isAbort(error)) setFailed(true)
            })
    }

    function loadNextPage({ search, page: next, signal }: TypeaheadRequest & { page: number }) {
        addLog(`page ${next} "${search}"`)
        setFailed(false)
        searchImages({ search, page: next, pageSize: PAGE_SIZE, signal })
            .then((result) => {
                // A new array with the page appended: the Typeahead renders only the new rows.
                setItems((current) => [...current, ...result.items])
                setPage(result.page)
                setTotalPages(result.totalPages)
            })
            .catch((error: unknown) => {
                if (!isAbort(error)) setFailed(true)
            })
    }

    return (
        <div id={sectionId} className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-8">
            <Typeahead
                label={label}
                listLabel="Matching images"
                toggleLabel="Show images"
                placeholder="Type an image name"
                items={items}
                getKey={(image) => image.sysId}
                getLabel={(image) => image.name}
                value={text}
                onValueChange={(next) => {
                    setText(next)
                    setFailed(false)
                }}
                lazy={{
                    debounceMs,
                    loading: failed ? false : undefined,
                    onSearch: (request) => {
                        addLog(`search "${request.search}"`)
                        loadFirstPage(request)
                    },
                    onPopoverOpened: (request) => {
                        addLog(`open "${request.search}"`)
                        loadFirstPage(request)
                    },
                    pagination: paged ? { page, totalPages, onScrollEnd: loadNextPage } : undefined,
                }}
            />
            <div className="flex min-w-0 flex-col gap-1">
                <span className="text-sm font-semibold">Requests</span>
                <ol aria-label="Request log" className="font-mono text-sm text-base-content/70">
                    {requestLog.map((entry, index) => (
                        // The log only grows, so the index is a stable key.
                        <li key={index}>{entry}</li>
                    ))}
                </ol>
                {failed && <p className="text-error">Could not load images.</p>}
            </div>
        </div>
    )
}

function LazySearchVariation(): JSX.Element {
    return <LazyImageDemo sectionId="lazy-search" label="Image" />
}

function PagedSearchVariation(): JSX.Element {
    return <LazyImageDemo sectionId="paged-search" label="Image (paged)" debounceMs={250} paged />
}

function EmptySearchStateVariation(): JSX.Element {
    return <LazyImageDemo sectionId="empty-search" label="Image (empty source)" delayMs={300} empty />
}

function LoadingStateVariation(): JSX.Element {
    return <LazyImageDemo sectionId="slow-search" label="Image (slow source)" delayMs={5000} />
}

function PreselectedValueVariation(): JSX.Element {
    return <LazyImageDemo sectionId="preselected-value" label="Image (preselected)" initialText="10on.png" />
}

const typeahead: PlaygroundComponent = {
    slug: 'typeahead',
    name: 'Typeahead',
    category: 'Actions',
    summary:
        "A combobox built from the daisyUI dropdown, input and menu. In lazy mode it makes no request itself: it asks the page through callbacks, and shows a loading state until the page passes new items. The search demos read the instance's db_image table through the Table API.",
    docsUrl: 'https://daisyui.com/components/dropdown/',
    variations: [
        {
            slug: 'lazy-search',
            name: 'Lazy search',
            description:
                'Typing shows Searching at once and calls onSearch 500 ms after the last keystroke. A failed request passes loading={false} and shows an error.',
            Render: LazySearchVariation,
        },
        {
            slug: 'paged-search',
            name: 'Paged search',
            description:
                'Pages of 20, with debounceMs set to 250. Scrolling to the end of the list calls onScrollEnd for the next page.',
            Render: PagedSearchVariation,
        },
        {
            slug: 'empty-search-state',
            name: 'Empty search state',
            description:
                'This source has no rows, so every search ends in No matches: what the list shows when nothing fits. It answers after 300 ms and sends no request.',
            Render: EmptySearchStateVariation,
        },
        {
            slug: 'loading-state',
            name: 'Loading state',
            description:
                'Each search waits 5 seconds before it reads db_image, so Searching… stays on screen. A keystroke or closing the list cancels the wait.',
            Render: LoadingStateVariation,
        },
        {
            slug: 'preselected-value',
            name: 'Preselected value',
            description:
                'The field starts with 10on.png, an out-of-box image. Nothing is requested until the list opens; opening lists every image, not just that one, because the selected text is not a search until the user types.',
            Render: PreselectedValueVariation,
        },
    ],
}

export default typeahead
