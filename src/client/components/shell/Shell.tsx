import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import type { PageHeader } from './pageHeader'

// The showcase shell, laid out like Employee Slate (see docs/showcase-shell.md). The rail is the left column. The page
// card (`data-card`) is the scroll container, inset 8px from the rail and the top as in the capture, with a 56px header strip at
// its top. The strip shows the page's icon, title and subtitle, and the headerEnd slot on the right (see "Page header" in
// docs/showcase-shell.md). The shell has no data-theme of its own: it paints the app theme that ThemeProvider sets on <html>.
const FADE_MS = 150

function reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// When pageKey changes, the old content fades out over 150ms, then the new content renders with no enter animation.
// With reduced motion the swap is immediate.
function PageFade({ pageKey, children }: { pageKey: string; children: ReactNode }): JSX.Element {
    const [shownKey, setShownKey] = useState(pageKey)
    const [outgoing, setOutgoing] = useState<{ node: ReactNode } | null>(null)
    const [fading, setFading] = useState(false)
    // The content of the page on screen. Captured before a change, so the outgoing copy is the old page.
    const latest = useRef<ReactNode>(children)

    useLayoutEffect(() => {
        if (pageKey === shownKey) {
            latest.current = children
            setOutgoing(null)
        }
    })

    useLayoutEffect(() => {
        if (pageKey === shownKey) return
        if (reducedMotion()) {
            setOutgoing(null)
            setShownKey(pageKey)
            return
        }
        setOutgoing({ node: latest.current })
        setFading(false)
        // Start the fade on the next frame, so the browser sees the opacity-100 state first and the transition runs.
        const frame = requestAnimationFrame(() => setFading(true))
        const timer = window.setTimeout(() => {
            setOutgoing(null)
            setShownKey(pageKey)
        }, FADE_MS)
        return () => {
            cancelAnimationFrame(frame)
            window.clearTimeout(timer)
        }
    }, [pageKey, shownKey])

    if (outgoing !== null) {
        return (
            <div
                className={
                    fading
                        ? 'opacity-0 transition-opacity duration-150 ease-linear motion-reduce:transition-none'
                        : 'opacity-100 transition-opacity duration-150 ease-linear motion-reduce:transition-none'
                }
            >
                {outgoing.node}
            </div>
        )
    }
    return <>{children}</>
}

// The header strip. The title is the page's <h1>. On a phone the strip shares the row of the menu button (pl-14 clears it), and
// the subtitle is hidden. The title block truncates before the headerEnd slot shrinks. The inner row has the page content's
// max-w-[80rem], so the icon lines up with the content's left edge and headerEnd with its right edge.
function HeaderStrip({ header, headerEnd }: { header: PageHeader; headerEnd?: ReactNode }): JSX.Element {
    const { icon: Icon, title, subtitle } = header
    return (
        <header className="sticky top-0 z-[2] -mx-2 h-14 shrink-0 bg-es-surface px-2 max-[768px]:pl-14">
            <div className="mx-auto flex h-full w-full max-w-[80rem] items-center gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Icon size={24} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                    <div className="flex min-w-0 flex-col">
                        <h1 className="truncate text-xl leading-7 font-semibold">{title}</h1>
                        {subtitle && (
                            <p className="truncate text-sm leading-5 text-base-content/70 max-[768px]:hidden">{subtitle}</p>
                        )}
                    </div>
                </div>
                {headerEnd && (
                    <div data-header-end className="flex shrink-0 items-center gap-2">
                        {headerEnd}
                    </div>
                )}
            </div>
        </header>
    )
}

type ShellProps = {
    sidebar: ReactNode
    mobileMenu: ReactNode
    pageKey: string
    header: PageHeader
    // The right end of the header strip, for the app (notifications, a profile menu). Pages do not write into it.
    headerEnd?: ReactNode
    children: ReactNode
}

export default function Shell(props: ShellProps): JSX.Element {
    const { sidebar, mobileMenu, pageKey, header, headerEnd, children } = props
    const cardRef = useRef<HTMLDivElement>(null)

    // A page change starts at the top of the card.
    useEffect(() => {
        if (cardRef.current) cardRef.current.scrollTop = 0
    }, [pageKey])

    return (
        <div className="relative grid h-screen grid-cols-[auto_1fr] overflow-hidden bg-es-surface text-base-content font-['ServiceNow_Sans',sans-serif]">
            {sidebar}
            <div className="relative flex min-w-0 overflow-hidden">
                {mobileMenu}
                <main className="flex flex-1 flex-col min-w-0 pt-2 pl-2 max-[768px]:p-0">
                    <div
                        ref={cardRef}
                        data-card
                        className="relative flex flex-1 flex-col overflow-auto px-4 rounded-t-[27.2px] bg-es-surface"
                    >
                        <HeaderStrip header={header} headerEnd={headerEnd} />
                        <div className="mx-auto w-full max-w-[80rem]">
                            <PageFade pageKey={pageKey}>{children}</PageFade>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
