import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// list is CSS only. The list is a ul with class "list", and each row is an li with class "list-row". Each row lays out
// its children as columns in a grid. "list-col-grow" makes one column take the free space. "list-col-wrap" moves a
// column to a new line under the others.
const songs = [
    { title: 'Midnight City', artist: 'Driving through the night' },
    { title: 'Golden Hour', artist: 'Slow mornings, long evenings' },
    { title: 'Northern Lights', artist: 'A quiet winter album' },
    { title: 'Harbour Lane', artist: 'Field recordings from the coast' },
]

// A plain placeholder cover. It stands in for an image so the page needs no network request.
function Cover(): JSX.Element {
    return <div className="size-10 rounded-box bg-linear-to-br from-primary to-secondary" aria-hidden="true" />
}

function PlayIcon(): JSX.Element {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
        </svg>
    )
}

export default function ListPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">List</h1>
                <p className="text-base-content/70">
                    A vertical list of rows, such as songs, files or people. Each row can hold a leading number, an image,
                    a text block and actions.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/list/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for List
                </a>
            </div>

            <DemoSection title="Basic list" description="A number, a cover, and a text column that grows to fill the row.">
                <ul className="list rounded-box bg-base-100 shadow-md">
                    <li className="p-4 pb-2 text-xs tracking-wide opacity-60">Most played this week</li>
                    {songs.map((song, index) => (
                        <li key={song.title} className="list-row">
                            <div className="text-4xl font-thin tabular-nums opacity-30">{String(index + 1).padStart(2, '0')}</div>
                            <Cover />
                            <div className="list-col-grow">
                                <div>{song.title}</div>
                                <div className="text-xs font-semibold uppercase opacity-60">{song.artist}</div>
                            </div>
                        </li>
                    ))}
                </ul>
            </DemoSection>

            <DemoSection title="With actions" description="Buttons at the end of a row use btn-ghost so the list stays calm.">
                <ul className="list rounded-box bg-base-100 shadow-md">
                    {songs.map((song) => (
                        <li key={song.title} className="list-row">
                            <Cover />
                            <div className="list-col-grow">
                                <div>{song.title}</div>
                                <div className="text-xs font-semibold uppercase opacity-60">{song.artist}</div>
                            </div>
                            <button type="button" className="btn btn-square btn-ghost" aria-label={'Play ' + song.title}>
                                <PlayIcon />
                            </button>
                        </li>
                    ))}
                </ul>
            </DemoSection>

            <DemoSection
                title="Wrapped column"
                description="list-col-wrap moves the description to its own line, under the title and the cover."
            >
                <ul className="list rounded-box bg-base-100 shadow-md">
                    {songs.slice(0, 2).map((song) => (
                        <li key={song.title} className="list-row">
                            <Cover />
                            <div className="list-col-grow">{song.title}</div>
                            <div className="list-col-wrap text-xs font-semibold uppercase opacity-60">{song.artist}</div>
                        </li>
                    ))}
                </ul>
            </DemoSection>
        </div>
    )
}
