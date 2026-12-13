import { useState } from 'react'
import type { JSX } from 'react'
import { DayPicker } from 'react-day-picker'
import type { DateRange } from 'react-day-picker'
import DemoSection from '../../components/DemoSection'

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

export default function CalendarPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Calendar</h1>
                <p className="text-base-content/70">
                    A calendar shows a month and lets the user pick a date or a range. These calendars use react-day-picker, and
                    the daisyUI calendar class styles it through the react-day-picker root class. The selected date is shown
                    below each calendar.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/calendar/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Calendar documentation
                </a>
            </div>

            <DemoSection title="Single date" description="Pick one day. Click it again to clear it.">
                <SingleDateDemo />
            </DemoSection>

            <DemoSection title="Date range" description="Pick a start day and an end day.">
                <RangeDateDemo />
            </DemoSection>
        </div>
    )
}
