import type { JSX } from 'react'
import DataTable from './data-table/DataTable'
import { usePagination } from './data-table/usePagination'
import type { PlaygroundComponent } from '../registry'

interface PersonDetails {
    name: string
    role: string
    company: string
    location: string
    start: string
}

interface NumberedPerson extends PersonDetails {
    id: number
}

const people: PersonDetails[] = [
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

// Repeats the base people up to `count` rows. The id is the 1-based row number, and it is the React key.
function numberedPeople(count: number): NumberedPerson[] {
    return [...Array(count).keys()].map((index) => ({ ...people[index % people.length], id: index + 1 }))
}

const fourRows = numberedPeople(4)
const fiveRows = numberedPeople(5)
const twoRows = numberedPeople(2)
const thirtyRows = numberedPeople(30)
const manyRows = numberedPeople(120)

function PersonHeader(): JSX.Element {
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

function PersonRows({ rows }: { rows: NumberedPerson[] }): JSX.Element {
    return (
        <tbody>
            {rows.map((person) => (
                <tr key={person.id}>
                    <th>{person.id}</th>
                    <td>{person.name}</td>
                    <td>{person.role}</td>
                    <td>{person.location}</td>
                </tr>
            ))}
        </tbody>
    )
}

function PaginatedDemo(): JSX.Element {
    const { rows, pagination } = usePagination(manyRows, 10)
    return (
        <DataTable aria-label="Paginated people" pagination={pagination}>
            <PersonHeader />
            <PersonRows rows={rows} />
        </DataTable>
    )
}

function FullHeightDemo(): JSX.Element {
    const { rows, pagination } = usePagination(manyRows, 25)
    return (
        <DataTable
            aria-label="Full height people"
            fullHeight
            fixedHeader
            className="table-zebra min-w-[40rem]"
            pagination={pagination}
        >
            <PersonHeader />
            <PersonRows rows={rows} />
        </DataTable>
    )
}

function AboutVariation(): JSX.Element {
    return (
        <>
            <p className="text-base-content/70">
                The daisyUI table, wrapped in a React component that adds pagination, a fixed header and full height. All
                of them are optional, and every native table property goes to the table itself.
            </p>
            <a
                className="link link-primary w-fit"
                href="https://daisyui.com/components/table/"
                target="_blank"
                rel="noopener noreferrer"
            >
                daisyUI docs for Table
            </a>
        </>
    )
}

function DefaultVariation(): JSX.Element {
    return (
        <DataTable aria-label="People">
            <PersonHeader />
            <PersonRows rows={fourRows} />
        </DataTable>
    )
}

function PaginationVariation(): JSX.Element {
    return <PaginatedDemo />
}

function FixedHeaderVariation(): JSX.Element {
    return (
        <DataTable
            aria-label="People with a fixed header"
            fixedHeader
            className="table-zebra"
            boxClassName="h-64 rounded-box border border-base-content/10"
        >
            <PersonHeader />
            <PersonRows rows={thirtyRows} />
        </DataTable>
    )
}

function FullHeightVariation(): JSX.Element {
    return (
        <div className="h-96">
            {/* The 40rem minimum width makes the rows scroll sideways on narrow screens. */}
            <FullHeightDemo />
        </div>
    )
}

function TablePropertiesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Zebra</h3>
                <DataTable aria-label="Zebra people" className="table-zebra">
                    <PersonHeader />
                    <PersonRows rows={fourRows} />
                </DataTable>
            </div>

            <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Sizes</h3>
                <div className="flex flex-col gap-4">
                    <DataTable aria-label="Extra small people" className="table-xs">
                        <PersonHeader />
                        <PersonRows rows={twoRows} />
                    </DataTable>
                    <DataTable aria-label="Small people" className="table-sm">
                        <PersonHeader />
                        <PersonRows rows={twoRows} />
                    </DataTable>
                    <DataTable aria-label="Medium people" className="table-md">
                        <PersonHeader />
                        <PersonRows rows={twoRows} />
                    </DataTable>
                    <DataTable aria-label="Large people" className="table-lg">
                        <PersonHeader />
                        <PersonRows rows={twoRows} />
                    </DataTable>
                    <DataTable aria-label="Extra large people" className="table-xl">
                        <PersonHeader />
                        <PersonRows rows={twoRows} />
                    </DataTable>
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Pinned columns</h3>
                {/* table-pin-cols sticks every th to both edges; only the first column should stay pinned. */}
                <DataTable
                    aria-label="Pinned column people"
                    className="table-pin-cols [&_thead_th:not(:first-child)]:static"
                    boxClassName="max-w-md rounded-box border border-base-content/10"
                >
                    <thead>
                        <tr>
                            <th scope="col">No.</th>
                            <th scope="col">Name</th>
                            <th scope="col">Role</th>
                            <th scope="col">Company</th>
                            <th scope="col">Location</th>
                            <th scope="col">Start date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fiveRows.map((person) => (
                            <tr key={person.id}>
                                <th>{person.id}</th>
                                <td className="whitespace-nowrap">{person.name}</td>
                                <td className="whitespace-nowrap">{person.role}</td>
                                <td className="whitespace-nowrap">{person.company}</td>
                                <td className="whitespace-nowrap">{person.location}</td>
                                <td className="whitespace-nowrap">{person.start}</td>
                            </tr>
                        ))}
                    </tbody>
                </DataTable>
            </div>
        </div>
    )
}

const dataTable: PlaygroundComponent = {
    slug: 'data-table',
    name: 'Data Table',
    category: 'Data display',
    summary:
        'The daisyUI table, wrapped in a React component that adds pagination, a fixed header and full height. All of them are optional, and every native table property goes to the table itself.',
    docsUrl: 'https://daisyui.com/components/table/',
    variations: [
        {
            slug: 'about-the-data-table',
            name: 'About the Data Table',
            Render: AboutVariation,
        },
        {
            slug: 'default',
            name: 'Default',
            description: 'With no extra properties it is a daisyUI table in a scrolling box.',
            Render: DefaultVariation,
        },
        {
            slug: 'pagination',
            name: 'Pagination',
            description: 'Shows 10 rows per page with page buttons below, so a long list stays short on the page.',
            Render: PaginationVariation,
        },
        {
            slug: 'fixed-header',
            name: 'Fixed header',
            description: 'fixedHeader keeps the header row on top. The box needs a limited height, here 16rem.',
            Render: FixedHeaderVariation,
        },
        {
            slug: 'full-height',
            name: 'Full height',
            description:
                'fullHeight fills the parent, here 24rem tall. The rows scroll in both directions and the pagination stays below them.',
            Render: FullHeightVariation,
        },
        {
            slug: 'table-properties',
            name: 'Table properties',
            description: 'Properties and classes go to the table itself.',
            Render: TablePropertiesVariation,
        },
    ],
}

export default dataTable
