import type { JSX } from 'react'

// The two toggle icons of the rail and the phone menu. They are our own SVGs drawn to the Employee Slate capture
// (the 'menu' glyph is three lines, and 'menu-close' is the same lines with a left chevron). Lucide has no equivalent,
// so the rest of the shell stays on Lucide. Paths and wrapper follow the PR #34 icons (20x20 viewBox, stroke 1.5).
const GLYPHS = {
    menu: <path d="M3 5.5h14M3 10h14M3 14.5h14" />,
    'menu-close': <path d="M3 5.5h10M3 10h14M3 14.5h10M16.5 7.5 14 10l2.5 2.5" />,
}

export default function ToggleIcon({ name }: { name: 'menu' | 'menu-close' }): JSX.Element {
    return (
        <span className="inline-flex size-6 shrink-0 items-center justify-center">
            <svg
                width={20}
                height={20}
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                {GLYPHS[name]}
            </svg>
        </span>
    )
}
