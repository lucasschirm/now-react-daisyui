import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// timeline is CSS only. Each event is an li with three parts: a date (timeline-start), an icon in the middle
// (timeline-middle) and the text (timeline-end). An hr between two events draws the connector. daisyUI positions the
// parts from the class on the list (timeline-vertical or timeline-horizontal) and from the modifiers below.
type TimelineEvent = { date: string; text: string }

const events: TimelineEvent[] = [
    { date: '1984', text: 'First Macintosh released' },
    { date: '1995', text: 'Windows 95 launched' },
    { date: '2007', text: 'First iPhone announced' },
    { date: '2020', text: 'First Apple silicon Mac' },
]

function CheckIcon(): JSX.Element {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5" aria-hidden="true">
            <path
                fillRule="evenodd"
                d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                clipRule="evenodd"
            />
        </svg>
    )
}

// The class on the list and the end class are passed in as full strings, so nothing is built from parts.
function TimelineList({
    listClass,
    endClass,
    showDate,
    lineClass,
    items,
}: {
    listClass: string
    endClass: string
    showDate: boolean
    lineClass?: string
    items: TimelineEvent[]
}): JSX.Element {
    return (
        <ul className={listClass}>
            {items.map((item, index) => (
                <li key={item.date}>
                    {index > 0 && <hr className={lineClass} />}
                    {showDate && <div className="timeline-start">{item.date}</div>}
                    <div className="timeline-middle text-primary">
                        <CheckIcon />
                    </div>
                    <div className={endClass}>{item.text}</div>
                    {index < items.length - 1 && <hr className={lineClass} />}
                </li>
            ))}
        </ul>
    )
}

function VerticalVariation(): JSX.Element {
    return (
        <TimelineList
            listClass="timeline timeline-vertical"
            endClass="timeline-end timeline-box"
            showDate
            items={events}
        />
    )
}

function HorizontalVariation(): JSX.Element {
    return (
        <div className="overflow-x-auto">
            <TimelineList
                listClass="timeline timeline-horizontal"
                endClass="timeline-end timeline-box"
                showDate
                items={events}
            />
        </div>
    )
}

function CompactVariation(): JSX.Element {
    return (
        <TimelineList
            listClass="timeline timeline-vertical timeline-compact"
            endClass="timeline-end timeline-box"
            showDate={false}
            items={events}
        />
    )
}

function SnapIconVariation(): JSX.Element {
    return (
        <TimelineList
            listClass="timeline timeline-vertical timeline-snap-icon"
            endClass="timeline-end timeline-box"
            showDate={false}
            items={events}
        />
    )
}

function WithoutBoxesVariation(): JSX.Element {
    return (
        <TimelineList
            listClass="timeline timeline-vertical"
            endClass="timeline-end"
            showDate
            lineClass="bg-secondary"
            items={events}
        />
    )
}

const timeline: PlaygroundComponent = {
    slug: 'timeline',
    name: 'Timeline',
    category: 'Data display',
    summary: 'A list of events in order, joined by a line. Use it for history, progress or a log of steps.',
    docsUrl: 'https://daisyui.com/components/timeline/',
    variations: [
        {
            slug: 'vertical',
            name: 'Vertical',
            description: 'The default: dates on the left, events on the right.',
            Render: VerticalVariation,
        },
        {
            slug: 'horizontal',
            name: 'Horizontal',
            description: 'timeline-horizontal runs the events left to right.',
            Render: HorizontalVariation,
        },
        {
            slug: 'compact',
            name: 'Compact',
            description: 'timeline-compact moves every event to one side.',
            Render: CompactVariation,
        },
        {
            slug: 'snap-icon',
            name: 'Snap icon',
            description: 'timeline-snap-icon puts the icon at the start of the line.',
            Render: SnapIconVariation,
        },
        {
            slug: 'without-boxes',
            name: 'Without boxes',
            description: 'Leave out timeline-box for plain text.',
            Render: WithoutBoxesVariation,
        },
    ],
}

export default timeline
