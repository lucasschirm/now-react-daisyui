import { useState } from 'react'
import type { JSX } from 'react'
import { APPROVALS, REQUESTS } from '../data'
import { SlateIcon } from '../icons'
import { RequestRow } from './CanvasSection'

type Tab = 'tasks' | 'requests'
type Outcome = 'Approved' | 'Rejected'
type Decided = { approval: (typeof APPROVALS)[number]; outcome: Outcome }

const FADE_MS = 150

function reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Tasks and requests: approvals that fade out on a decision, the empty state with the completed list, and the requests.
// Filters and Priorities are display-only, and the approval decisions are not sent anywhere.
export default function InboxSection(): JSX.Element {
    const [tab, setTab] = useState<Tab>('tasks')
    const [decided, setDecided] = useState<Decided[]>([])
    const [leaving, setLeaving] = useState<string[]>([])
    const [showCompleted, setShowCompleted] = useState(false)

    const decidedIds = decided.map((item) => item.approval.id)
    const pending = APPROVALS.filter((approval) => !decidedIds.includes(approval.id))

    function decide(approval: (typeof APPROVALS)[number], outcome: Outcome) {
        if (leaving.includes(approval.id)) return
        const finish = () => {
            setDecided((items) => [...items, { approval, outcome }])
            setLeaving((ids) => ids.filter((id) => id !== approval.id))
        }
        // With reduced motion the card leaves at once.
        if (reducedMotion()) {
            finish()
            return
        }
        setLeaving((ids) => [...ids, approval.id])
        window.setTimeout(finish, FADE_MS)
    }

    return (
        <div>
            <h1 className="text-3xl font-normal">Tasks and requests</h1>

            <div className="mt-4 flex items-center gap-4">
                <div role="tablist" aria-label="Tasks and requests" className="inline-flex rounded-full bg-base-100 p-1">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'tasks'}
                        onClick={() => setTab('tasks')}
                        className={tab === 'tasks' ? 'h-8 rounded-full px-2 text-sm bg-secondary' : 'h-8 rounded-full px-2 text-sm text-secondary-content'}
                    >
                        Tasks
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'requests'}
                        onClick={() => setTab('requests')}
                        className={tab === 'requests' ? 'h-8 rounded-full px-2 text-sm bg-secondary' : 'h-8 rounded-full px-2 text-sm text-secondary-content'}
                    >
                        Requests
                    </button>
                </div>

                <div className="dropdown">
                    <button type="button" className="btn btn-ghost btn-sm">
                        <SlateIcon name="filter" />
                        Filters
                    </button>
                    <div className="dropdown-content menu z-[1] w-52 rounded-box bg-base-100 p-2 shadow">
                        <label className="flex items-center gap-2 p-2 text-sm">
                            <input type="checkbox" className="checkbox checkbox-sm" />
                            New
                        </label>
                        <label className="flex items-center gap-2 p-2 text-sm">
                            <input type="checkbox" className="checkbox checkbox-sm" />
                            In Progress
                        </label>
                        <label className="flex items-center gap-2 p-2 text-sm">
                            <input type="checkbox" className="checkbox checkbox-sm" />
                            Complete
                        </label>
                    </div>
                </div>

                <button type="button" className="btn btn-ghost btn-sm ml-auto">
                    <SlateIcon name="sort" />
                    Priorities
                    <SlateIcon name="chevron-down" />
                </button>
            </div>

            {tab === 'requests' ? (
                <div className="mt-8 flex flex-col gap-4">
                    {REQUESTS.map((request) => (
                        <RequestRow key={request.number} request={request} />
                    ))}
                </div>
            ) : (
                <div className="mt-8 flex flex-col gap-4">
                    {pending.map((approval) => {
                        const isLeaving = leaving.includes(approval.id)
                        return (
                            <div
                                key={approval.id}
                                className={
                                    isLeaving
                                        ? 'rounded-box bg-base-100 p-4 flex items-center justify-between gap-4 opacity-0 transition-opacity duration-150 motion-reduce:transition-none'
                                        : 'rounded-box bg-base-100 p-4 flex items-center justify-between gap-4 transition-opacity duration-150 motion-reduce:transition-none'
                                }
                            >
                                <div className="min-w-0">
                                    <p className="text-base font-medium">{approval.title}</p>
                                    <p className="text-sm text-secondary-content">{`Requested by ${approval.requester} · ${approval.due}`}</p>
                                </div>
                                <div className="flex shrink-0 gap-2">
                                    <button type="button" onClick={() => decide(approval, 'Approved')} className="btn btn-sm btn-primary">
                                        Approve
                                    </button>
                                    <button type="button" onClick={() => decide(approval, 'Rejected')} className="btn btn-sm">
                                        Reject
                                    </button>
                                </div>
                            </div>
                        )
                    })}

                    {pending.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 pt-16 text-center">
                            <p className="text-base font-medium">You&apos;re all caught up</p>
                            <p className="text-secondary-content">No tasks at the moment.</p>
                            <button
                                type="button"
                                onClick={() => setShowCompleted(true)}
                                className="btn mt-6 bg-secondary rounded-field"
                            >
                                View completed items
                            </button>
                            {showCompleted
                                ? decided.map((item) => (
                                      <div key={item.approval.id} className="flex items-center gap-3 text-sm">
                                          <span>{item.approval.title}</span>
                                          <span
                                              className={
                                                  item.outcome === 'Approved'
                                                      ? 'badge badge-soft badge-success'
                                                      : 'badge badge-soft badge-error'
                                              }
                                          >
                                              {item.outcome}
                                          </span>
                                      </div>
                                  ))
                                : null}
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}
