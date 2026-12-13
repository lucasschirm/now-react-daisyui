import { useLayoutEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { SlateIcon } from './icons'

// The experience root. Its data-theme nests the Sand theme under this element, so the showcase's own theme on <html>
// is not changed. Leaving the experience restores the showcase theme. The tray is a direct child of this root, after
// the content column, so its absolute position is measured from the root.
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

export default function SlateShell(props: {
    scheme: 'light' | 'dark'
    sidebar: ReactNode
    mobileMenu: ReactNode
    tray: ReactNode
    showBack: boolean
    onBack: () => void
    pageKey: string
    // Fixed UI that must not fade with the page, such as the floating ask bar. It renders inside the content column
    // (which is relative), so it centres on that column and follows the rail when it expands.
    overlay?: ReactNode
    children: ReactNode
}): JSX.Element {
    const { scheme, sidebar, mobileMenu, tray, showBack, onBack, pageKey, overlay, children } = props
    return (
        <div
            data-theme={scheme === 'dark' ? 'sand-dark' : 'sand'}
            className="relative grid h-screen grid-cols-[auto_1fr] overflow-hidden bg-es-surface text-base-content font-['ServiceNow_Sans',sans-serif]"
        >
            {sidebar}
            <div className="relative flex min-w-0 overflow-hidden">
                {mobileMenu}
                <main className="flex flex-1 flex-col min-w-0 pt-2 pl-2 max-[768px]:p-0">
                    <div className="relative flex flex-1 flex-col overflow-auto px-4 rounded-t-[27.2px] bg-es-surface max-[768px]:pt-[52px]">
                        <header className="sticky top-0 z-[2] -mx-2 h-14 shrink-0 p-2 bg-es-surface">
                            <button
                                type="button"
                                aria-label="Back"
                                onClick={onBack}
                                className={showBack ? 'btn btn-ghost btn-circle' : 'btn btn-ghost btn-circle invisible'}
                            >
                                <SlateIcon name="back" />
                            </button>
                        </header>
                        <div className="mx-auto w-full max-w-[80rem]">
                            <PageFade pageKey={pageKey}>{children}</PageFade>
                        </div>
                    </div>
                </main>
                {overlay}
            </div>
            {tray}
        </div>
    )
}
