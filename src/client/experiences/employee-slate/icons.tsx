import type { JSX } from 'react'

// Simple inline icons drawn for this app. They are not copies of ServiceNow's icon paths.
// 20x20 viewBox, stroke="currentColor", stroke-width 1.5. The four section icons also have a filled form.
export type SlateIconName =
    | 'home'
    | 'canvas'
    | 'inbox'
    | 'orgchart'
    | 'chat'
    | 'bell'
    | 'menu'
    | 'menu-close'
    | 'plus'
    | 'mic'
    | 'send'
    | 'sparkle'
    | 'back'
    | 'kebab'
    | 'close'
    | 'search'
    | 'filter'
    | 'sort'
    | 'chevron-down'
    | 'pencil'
    | 'user'
    | 'moon'
    | 'gear'
    | 'logout'
    | 'panel'

const GLYPHS: Record<SlateIconName, JSX.Element> = {
    home: <path d="M3 9.5 10 3.5l7 6V17h-4.5v-4.5h-5V17H3z" />,
    canvas: (
        <>
            <rect x="3" y="3" width="6" height="6" rx="1" />
            <rect x="11" y="3" width="6" height="6" rx="1" />
            <rect x="3" y="11" width="6" height="6" rx="1" />
            <rect x="11" y="11" width="6" height="6" rx="1" />
        </>
    ),
    inbox: (
        <>
            <rect x="4" y="3.5" width="12" height="13.5" rx="2" />
            <path d="M7.5 10.5 9.2 12.2 12.5 8.5" />
        </>
    ),
    orgchart: (
        <>
            <rect x="7" y="2.5" width="6" height="4" rx="1" />
            <rect x="2" y="13.5" width="4.5" height="4" rx="1" />
            <rect x="7.75" y="13.5" width="4.5" height="4" rx="1" />
            <rect x="13.5" y="13.5" width="4.5" height="4" rx="1" />
            <path d="M10 6.5v3M4.25 13.5v-2.5h11.5v2.5M10 9.5v1" />
        </>
    ),
    chat: <path d="M4 5h12v8.5H9.2L5.5 16.5v-3H4z" />,
    bell: (
        <>
            <path d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 2h-13z" />
            <path d="M8.5 17.5a1.5 1.5 0 0 0 3 0" />
        </>
    ),
    menu: <path d="M3 5.5h14M3 10h14M3 14.5h14" />,
    'menu-close': <path d="M3 5.5h10M3 10h14M3 14.5h10M16.5 7.5 14 10l2.5 2.5" />,
    plus: <path d="M10 4v12M4 10h12" />,
    mic: (
        <>
            <rect x="7.5" y="2.5" width="5" height="9" rx="2.5" />
            <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" />
        </>
    ),
    send: <path d="M3 10 17 4l-6 13-2.5-5.5z" />,
    sparkle: <path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z" />,
    back: <path d="M16 10H4M9 5l-5 5 5 5" />,
    kebab: (
        <>
            <circle cx="10" cy="4" r="1" fill="currentColor" />
            <circle cx="10" cy="10" r="1" fill="currentColor" />
            <circle cx="10" cy="16" r="1" fill="currentColor" />
        </>
    ),
    close: <path d="M5 5l10 10M15 5 5 15" />,
    search: (
        <>
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5 17 17" />
        </>
    ),
    filter: <path d="M3 5h14M6 10h8M9 15h2" />,
    sort: <path d="M6 4v12M3.5 13.5 6 16l2.5-2.5M14 16V4M11.5 6.5 14 4l2.5 2.5" />,
    'chevron-down': <path d="M5 8l5 5 5-5" />,
    pencil: <path d="M13.5 4.5l2 2L8 14l-3 1 1-3z" />,
    user: (
        <>
            <circle cx="10" cy="7" r="3.5" />
            <path d="M3.5 17.5c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5" />
        </>
    ),
    moon: <path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z" />,
    gear: (
        <>
            <circle cx="10" cy="10" r="2.5" />
            <path d="M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.4 1.4M13.6 13.6 15 15M5 15l1.4-1.4M13.6 6.4 15 5" />
        </>
    ),
    logout: <path d="M8 4H4.5v12H8M11 6.5 14.5 10 11 13.5M14.5 10h-7" />,
    panel: (
        <>
            <rect x="3" y="3" width="14" height="14" rx="2" />
            <path d="M8 3v14" />
        </>
    ),
}

// Only the four section icons have a filled form, so `filled` is used for them alone. `size` 32 is the greeting's
// sparkle (its wrapper is 32px and the 20x20 viewBox scales up). The wrapper classes are literal strings, for the purge.
export function SlateIcon({ name, filled, size = 20 }: { name: SlateIconName; filled?: boolean; size?: 20 | 32 }): JSX.Element {
    return (
        <span
            className={
                size === 32
                    ? 'inline-flex size-8 items-center justify-center shrink-0'
                    : 'inline-flex size-6 items-center justify-center shrink-0'
            }
        >
            <svg
                width={size}
                height={size}
                viewBox="0 0 20 20"
                fill={filled ? 'currentColor' : 'none'}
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
