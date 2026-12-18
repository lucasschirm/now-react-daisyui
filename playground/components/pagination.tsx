import { useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

const PAGE_COUNT = 7

// daisyUI has no pagination class. The pattern is a `join` group of `join-item btn` buttons, and the current
// page gets `btn-active`. Full class names only, one lookup per size, so Tailwind sees every class.
const ITEM_CLASS = {
    default: {
        idle: 'join-item btn',
        active: 'join-item btn btn-active',
    },
    sm: {
        idle: 'join-item btn btn-sm',
        active: 'join-item btn btn-sm btn-active',
    },
    lg: {
        idle: 'join-item btn btn-lg',
        active: 'join-item btn btn-lg btn-active',
    },
} as const

// The current page is state. Previous and Next move it by one and are disabled at the ends.
// Numbered buttons jump to their page. The buttons are not links, so the URL never changes.
function PaginationDemo({ size = 'default' }: { size?: keyof typeof ITEM_CLASS }): JSX.Element {
    const [current, setCurrent] = useState(1)
    const classes = ITEM_CLASS[size]
    const pages = [...Array(PAGE_COUNT).keys()].map((index) => index + 1)

    return (
        <div className="flex flex-col gap-3">
            <div className="w-full overflow-x-auto">
                <div className="join" role="group" aria-label="Pagination">
                    <button
                        type="button"
                        className={classes.idle}
                        disabled={current === 1}
                        onClick={() => setCurrent((page) => Math.max(1, page - 1))}
                    >
                        «
                    </button>
                    {pages.map((page) => {
                        const isCurrent = page === current
                        return (
                            <button
                                key={page}
                                type="button"
                                className={isCurrent ? classes.active : classes.idle}
                                aria-current={isCurrent ? 'page' : undefined}
                                aria-label={`Page ${page}`}
                                onClick={() => setCurrent(page)}
                            >
                                {page}
                            </button>
                        )
                    })}
                    <button
                        type="button"
                        className={classes.idle}
                        disabled={current === PAGE_COUNT}
                        onClick={() => setCurrent((page) => Math.min(PAGE_COUNT, page + 1))}
                    >
                        »
                    </button>
                </div>
            </div>
            <p className="text-base-content/70">
                Page {current} of {PAGE_COUNT}
            </p>
        </div>
    )
}

function BasicVariation(): JSX.Element {
    return <PaginationDemo />
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <PaginationDemo size="sm" />
            <PaginationDemo size="lg" />
        </div>
    )
}

const pagination: PlaygroundComponent = {
    slug: 'pagination',
    name: 'Pagination',
    category: 'Navigation',
    summary:
        'Pagination moves between pages of results. daisyUI has no pagination class. It is built from a join group of buttons, and the current page gets btn-active. The page needs JavaScript to change the current page.',
    docsUrl: 'https://daisyui.com/components/pagination/',
    variations: [
        {
            slug: 'basic',
            name: 'Basic',
            description: 'Click a number, or Previous and Next, to change the current page.',
            Render: BasicVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'The size is set on each button in the group.',
            Render: SizesVariation,
        },
    ],
}

export default pagination
