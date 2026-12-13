import { useState } from 'react'
import type { JSX } from 'react'
import { REQUESTS, STATUS_BADGE, TYPE_BADGE, type SlateRequest } from '../data'
import { SlateIcon } from '../icons'

// One request as a bordered card: type and status badges, the title and the last update.
export function RequestRow({ request }: { request: SlateRequest }): JSX.Element {
    return (
        <div className="rounded-2xl border border-base-300 p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2">
                <span className={TYPE_BADGE}>{request.type}</span>
                <span className={STATUS_BADGE[request.status]}>{request.status}</span>
            </div>
            <p className="truncate text-base">{`${request.number} - ${request.title}`}</p>
            <p className="text-sm text-secondary-content">{`Updated ${request.updated}`}</p>
        </div>
    )
}

// The Canvas page: a header, and a Requests widget that shows two requests until View more is pressed.
export default function CanvasSection(): JSX.Element {
    const [showAll, setShowAll] = useState(false)
    const rows = showAll ? REQUESTS : REQUESTS.slice(0, 2)

    return (
        <div>
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-normal">Canvas</h1>
                    <p className="text-base text-secondary-content">
                        Your space to organize the things that are important to you.
                    </p>
                </div>
                <button type="button" aria-label="Edit canvas" className="btn btn-circle bg-secondary">
                    <SlateIcon name="pencil" />
                </button>
            </div>

            <div className="mt-16 flex justify-center">
                <div className="w-full max-w-[394px] rounded-box bg-base-100 p-4 flex flex-col gap-4">
                    <h2 className="text-sm font-semibold">Requests</h2>
                    {rows.map((request) => (
                        <RequestRow key={request.number} request={request} />
                    ))}
                    {showAll ? null : (
                        <button
                            type="button"
                            onClick={() => setShowAll(true)}
                            className="btn btn-block rounded-full bg-secondary font-medium"
                        >
                            View more
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
