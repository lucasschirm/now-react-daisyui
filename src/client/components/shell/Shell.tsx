import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'

// The showcase shell, laid out like Employee Slate (see docs/showcase-shell.md). The rail is the left column. The page
// card is `main`, which is the scroll container, with a 56px strip at its top. The header prop sits at the right of that
// strip. The shell has no data-theme of its own: it paints the app theme that ThemeProvider sets on <html>.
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

export default function Shell(props: {
    sidebar: ReactNode
    mobileMenu: ReactNode
    pageKey: string
    header?: ReactNode
    children: ReactNode
}): JSX.Element {
    const { sidebar, mobileMenu, pageKey, header, children } = props
    const cardRef = useRef<HTMLElement>(null)

    // A page change starts at the top of the card.
    useEffect(() => {
        if (cardRef.current) cardRef.current.scrollTop = 0
    }, [pageKey])

    return (
        <div className="relative grid h-screen grid-cols-[auto_1fr] overflow-hidden bg-es-surface text-base-content font-['ServiceNow_Sans',sans-serif]">
            {sidebar}
            <div className="relative flex min-w-0 overflow-hidden">
                {mobileMenu}
                <main
                    ref={cardRef}
                    className="flex min-w-0 flex-1 flex-col overflow-auto rounded-t-[27.2px] bg-es-surface px-6 pt-2 max-[768px]:px-4 max-[768px]:pt-[52px]"
                >
                    <header className="sticky top-0 z-[2] -mx-6 flex h-14 shrink-0 items-center justify-end bg-es-surface px-6 max-[768px]:-mx-4 max-[768px]:px-4">
                        {header}
                    </header>
                    <div className="mx-auto w-full max-w-[80rem]">
                        <PageFade pageKey={pageKey}>{children}</PageFade>
                    </div>
                </main>
            </div>
        </div>
    )
}
