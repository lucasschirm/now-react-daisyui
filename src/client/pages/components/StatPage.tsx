import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// stat is CSS only. A "stats" wrapper lays out "stat" blocks in a row, or in a column with "stats-vertical".
// Each stat has optional parts: stat-title, stat-value, stat-desc, stat-figure (an icon at the top right) and
// stat-actions (buttons under the description).
function UsersIcon(): JSX.Element {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-4.13a4 4 0 11-8 0 4 4 0 018 0zm6 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    )
}

const colorValues = [
    { label: 'Primary', value: '4.2K', className: 'stat-value text-primary' },
    { label: 'Secondary', value: '1.8K', className: 'stat-value text-secondary' },
    { label: 'Accent', value: '960', className: 'stat-value text-accent' },
    { label: 'Success', value: '312', className: 'stat-value text-success' },
]

export default function StatPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Stat</h1>
                <p className="text-base-content/70">
                    A number with a title and a description, such as a total or a rate. Several stats sit together in a
                    stats group, in a row or in a column.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/stat/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI docs for Stat
                </a>
            </div>

            <DemoSection title="Horizontal" description="The default stats group lays the stats out in a row.">
                <div className="stats shadow">
                    <div className="stat">
                        <div className="stat-title">Total page views</div>
                        <div className="stat-value">89,400</div>
                        <div className="stat-desc">21% more than last month</div>
                    </div>
                    <div className="stat">
                        <div className="stat-title">Tasks done</div>
                        <div className="stat-value">31</div>
                        <div className="stat-desc">Two closed today</div>
                    </div>
                    <div className="stat">
                        <div className="stat-title">Open issues</div>
                        <div className="stat-value">4</div>
                        <div className="stat-desc">One is overdue</div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Vertical" description="stats-vertical stacks the stats in a column.">
                <div className="stats stats-vertical shadow">
                    <div className="stat">
                        <div className="stat-title">Downloads</div>
                        <div className="stat-value">31K</div>
                        <div className="stat-desc">Jan 1st - Feb 1st</div>
                    </div>
                    <div className="stat">
                        <div className="stat-title">New users</div>
                        <div className="stat-value">4,200</div>
                        <div className="stat-desc">Up 12% on last week</div>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The value takes a text color class.">
                <div className="stats shadow">
                    {colorValues.map((value) => (
                        <div key={value.label} className="stat">
                            <div className="stat-title">{value.label}</div>
                            <div className={value.className}>{value.value}</div>
                            <div className="stat-desc">Sample value</div>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Figure and actions" description="An icon at the top right, and buttons under the description.">
                <div className="stats shadow">
                    <div className="stat">
                        <div className="stat-figure text-primary">
                            <UsersIcon />
                        </div>
                        <div className="stat-title">Active users</div>
                        <div className="stat-value text-primary">8,540</div>
                        <div className="stat-desc">Last 30 days</div>
                        <div className="stat-actions">
                            <button type="button" className="btn btn-sm">View report</button>
                        </div>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
