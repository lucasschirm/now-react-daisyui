import { useState } from 'react'
import type { JSX } from 'react'
import { DayPicker } from 'react-day-picker'
import type { DateRange } from 'react-day-picker'
import type { PlaygroundComponent } from '../registry'

// daisyUI's calendar CSS targets react-day-picker's class names (rdp-*) under the .react-day-picker root class.
// The root class is passed through className, so no custom CSS is needed.
function SingleDateDemo(): JSX.Element {
    const [selected, setSelected] = useState<Date | undefined>(undefined)
    return (
        <div className="flex flex-col items-start gap-3">
            <DayPicker mode="single" selected={selected} onSelect={setSelected} className="react-day-picker" />
            <p className="text-sm text-base-content/70">
                Value: {selected ? selected.toDateString() : 'no date selected'}
            </p>
        </div>
    )
}

function RangeDateDemo(): JSX.Element {
    const [range, setRange] = useState<DateRange | undefined>(undefined)
    const from = range?.from ? range.from.toDateString() : 'none'
    const to = range?.to ? range.to.toDateString() : 'none'
    return (
        <div className="flex flex-col items-start gap-3">
            <DayPicker mode="range" selected={range} onSelect={setRange} className="react-day-picker" />
            <p className="text-sm text-base-content/70">
                Value: from {from}, to {to}
            </p>
        </div>
    )
}

function SingleDateVariation(): JSX.Element {
    return <SingleDateDemo />
}

function DateRangeVariation(): JSX.Element {
    return <RangeDateDemo />
}

const calendar: PlaygroundComponent = {
    slug: 'calendar',
    name: 'Calendar',
    category: 'Data input',
    summary:
        'A calendar shows a month and lets the user pick a date or a range. These calendars use react-day-picker, and the daisyUI calendar class styles it through the react-day-picker root class. The selected date is shown below each calendar.',
    docsUrl: 'https://daisyui.com/components/calendar/',
    variations: [
        {
            slug: 'single-date',
            name: 'Single date',
            description: 'Pick one day. Click it again to clear it.',
            Render: SingleDateVariation,
        },
        {
            slug: 'date-range',
            name: 'Date range',
            description: 'Pick a start day and an end day.',
            Render: DateRangeVariation,
        },
    ],
}

export default calendar
