import { useState } from 'react'
import type { JSX } from 'react'
import { PEOPLE, USER } from '../data'
import { SlateIcon } from '../icons'

type Person = (typeof PEOPLE)[number]

// The tree as rows, one per level: the top manager first, then the people who report to them, and so on.
function levelsOf(people: Person[]): Person[][] {
    const levels: Person[][] = []
    let level = people.filter((person) => person.managerId === null)
    while (level.length > 0) {
        levels.push(level)
        const parents = new Set(level.map((person) => person.id))
        level = people.filter((person) => person.managerId !== null && parents.has(person.managerId))
    }
    return levels
}

const LEVELS = levelsOf(PEOPLE)

function initialsOf(name: string): string {
    return name
        .split(' ')
        .map((word) => word[0])
        .join('')
}

function PersonCard({ person }: { person: Person }): JSX.Element {
    const isMe = person.name === USER.full
    return (
        <div
            className={
                isMe
                    ? 'rounded-2xl border border-base-300 p-3 flex items-center gap-3 w-56 ring-2 ring-primary'
                    : 'rounded-2xl border border-base-300 p-3 flex items-center gap-3 w-56'
            }
        >
            <div className="avatar avatar-placeholder">
                <div className="w-10 rounded-full bg-neutral text-neutral-content">
                    <span className="text-xs">{initialsOf(person.name)}</span>
                </div>
            </div>
            <div className="min-w-0">
                <p className="text-sm font-medium">{person.name}</p>
                <p className="text-xs text-secondary-content">{person.title}</p>
            </div>
        </div>
    )
}

// The Org chart page. Search keeps the people whose name contains the query, so a match shows its own row.
export default function OrgChartSection(): JSX.Element {
    const [query, setQuery] = useState('')
    const needle = query.trim().toLowerCase()
    const rows = LEVELS.map((level) => level.filter((person) => person.name.toLowerCase().includes(needle))).filter(
        (level) => level.length > 0,
    )

    return (
        <div>
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-3xl font-normal">Org chart</h1>
                <label className="input w-[252px]">
                    <SlateIcon name="search" />
                    <input
                        type="search"
                        placeholder="Search for an employee"
                        aria-label="Search for an employee"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </label>
            </div>

            <div className="mt-4 rounded-box bg-base-100 min-h-[628px] p-8 flex flex-col items-center gap-6">
                {rows.length === 0 ? (
                    <p className="m-auto text-base">No contents to show</p>
                ) : (
                    rows.map((level, index) => (
                        <div key={index} className="flex flex-wrap justify-center gap-6">
                            {level.map((person) => (
                                <PersonCard key={person.id} person={person} />
                            ))}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
