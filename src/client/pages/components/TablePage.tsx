import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// table is CSS only. Two options pin parts of the table while the rest scrolls. Both need a box with a fixed height or
// width and overflow set to auto, so the pinned parts stay put inside that box:
//   table-pin-rows pins the header row (the thead) to the top of the box.
//   table-pin-cols pins the first column to the left edge of the box.
const people = [
    { name: 'Cy Ganderton', role: 'Quality control', company: 'Littel and Vandervort', location: 'Canada', start: '2021-03-12' },
    { name: 'Hart Hagerty', role: 'Desktop support', company: 'Zemlak and Sons', location: 'United States', start: '2019-07-01' },
    { name: 'Brice Swyre', role: 'Tax accountant', company: 'Tromp and Hane', location: 'China', start: '2023-01-19' },
    { name: 'Marjy Ferencz', role: 'Office assistant', company: 'Rowe and Simpson', location: 'Russia', start: '2020-11-08' },
    { name: 'Yancy Tear', role: 'Community manager', company: 'Wyman and Sons', location: 'Brazil', start: '2022-05-30' },
    { name: 'Irma Vasilik', role: 'Editor', company: 'Hermann and Hahn', location: 'Venezuela', start: '2018-09-14' },
    { name: 'Meghann Durtnell', role: 'Nurse', company: 'Kuhn and Bins', location: 'Poland', start: '2024-02-02' },
    { name: 'Sigrid Gale', role: 'Software engineer', company: 'Hamill Group', location: 'Japan', start: '2017-06-21' },
    { name: 'Ferdie Hanna', role: 'Account executive', company: 'Crona Inc', location: 'Germany', start: '2021-10-05' },
    { name: 'Dacey Brandes', role: 'Project manager', company: 'Schulist LLC', location: 'Kenya', start: '2016-04-27' },
]

// The same header and rows are reused by the examples. The first column is the row number.
function Rows({ count }: { count: number }): JSX.Element {
    return (
        <tbody>
            {people.slice(0, count).map((person, index) => (
                <tr key={person.name}>
                    <th>{index + 1}</th>
                    <td>{person.name}</td>
                    <td>{person.role}</td>
                    <td>{person.location}</td>
                </tr>
            ))}
        </tbody>
    )
}

function Header(): JSX.Element {
    return (
        <thead>
            <tr>
                <th>No.</th>
                <th>Name</th>
                <th>Role</th>
                <th>Location</th>
            </tr>
        </thead>
    )
}

// The class is passed in as a full string, so each size is written out in full.
function SizedTable({ className }: { className: string }): JSX.Element {
    return (
        <div className="overflow-x-auto rounded-box border border-base-content/10">
            <table className={className}>
                <Header />
                <Rows count={3} />
            </table>
        </div>
    )
}

export default function TablePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Table</h1>
                <p className="text-base-content/70">
                    Rows and columns of data. Add zebra stripes for long tables, and pin the header or the first column so
                    they stay in view while the rest scrolls.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/table/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Table
                </a>
            </div>

            <DemoSection title="Default">
                <div className="overflow-x-auto">
                    <table className="table">
                        <Header />
                        <Rows count={4} />
                    </table>
                </div>
            </DemoSection>

            <DemoSection title="Zebra" description="table-zebra shades every other row.">
                <div className="overflow-x-auto">
                    <table className="table table-zebra">
                        <Header />
                        <Rows count={5} />
                    </table>
                </div>
            </DemoSection>

            <DemoSection title="Sizes" description="From extra small to extra large.">
                <div className="flex flex-col gap-4">
                    <SizedTable className="table table-xs" />
                    <SizedTable className="table table-sm" />
                    <SizedTable className="table table-md" />
                    <SizedTable className="table table-lg" />
                    <SizedTable className="table table-xl" />
                </div>
            </DemoSection>

            <DemoSection
                title="Pinned header"
                description="The box is 16rem tall, so the rows scroll inside it. The header row stays on top."
            >
                <div className="h-64 overflow-auto rounded-box border border-base-content/10">
                    <table className="table table-pin-rows table-zebra">
                        <Header />
                        <Rows count={people.length} />
                    </table>
                </div>
            </DemoSection>

            <DemoSection
                title="Pinned first column"
                description="The box is narrow, so the columns scroll sideways. The row number stays on the left."
            >
                <div className="max-w-md overflow-auto rounded-box border border-base-content/10">
                    <table className="table table-pin-cols">
                        <thead>
                            <tr>
                                <th>No.</th>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Company</th>
                                <th>Location</th>
                                <th>Start date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {people.slice(0, 5).map((person, index) => (
                                <tr key={person.name}>
                                    <th>{index + 1}</th>
                                    <td className="whitespace-nowrap">{person.name}</td>
                                    <td className="whitespace-nowrap">{person.role}</td>
                                    <td className="whitespace-nowrap">{person.company}</td>
                                    <td className="whitespace-nowrap">{person.location}</td>
                                    <td className="whitespace-nowrap">{person.start}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </DemoSection>
        </div>
    )
}
