import { useEffect, useId, useRef } from 'react'
import type { ReactNode, JSX } from 'react'

// The drawer host: a daisyUI drawer that wraps the whole page, with the details panel on the right.
// Focus moves to the panel's close button (marked data-drawer-close) on open, and back to the opener on close.
// `fill` makes the drawer take the height left by its parent (a flex column), so the page can fill the screen.
type DetailDrawerProps = {
    open: boolean
    onClose: () => void
    labelledBy?: string
    children: ReactNode
    panel: ReactNode
    fill?: boolean
}

export default function DetailDrawer({ open, onClose, labelledBy, children, panel, fill = false }: DetailDrawerProps): JSX.Element {
    const checkboxId = useId()
    const panelRef = useRef<HTMLElement>(null)

    useEffect(() => {
        if (!open) return
        const opener = document.activeElement
        let cancelled = false
        // daisyUI keeps drawer-side visibility:hidden until its open transition starts (a 0.1s delay with motion allowed),
        // and focus() is ignored while the panel is hidden. So the close button is focused after the side's animations end.
        const side = panelRef.current?.closest('.drawer-side')
        const animations = side?.getAnimations() ?? []
        void Promise.all(animations.map((animation) => animation.finished.catch(() => undefined))).then(() => {
            const panel = panelRef.current
            // Focus the user already moved inside the panel while it animated (a field in it) stays where it is.
            if (cancelled || panel === null || panel.contains(document.activeElement)) return
            panel.querySelector<HTMLElement>('[data-drawer-close]')?.focus()
        })
        return () => {
            cancelled = true
            if (opener instanceof HTMLElement) opener.focus()
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        function onKeyDown(event: KeyboardEvent) {
            // A control inside the panel already used this Escape (the Assigned to field clears its text), so the drawer stays open.
            if (event.key === 'Escape' && !event.defaultPrevented) onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [open, onClose])

    return (
        <div className={fill ? 'drawer drawer-end min-h-0 flex-1 grid-rows-[minmax(0,1fr)]' : 'drawer drawer-end'}>
            <input
                id={checkboxId}
                type="checkbox"
                className="drawer-toggle"
                checked={open}
                onChange={(event) => {
                    if (!event.target.checked) onClose()
                }}
            />
            <div className={fill ? 'drawer-content flex min-h-0 min-w-0 flex-col' : 'drawer-content min-w-0'}>{children}</div>
            <div className="drawer-side z-[9998]">
                <label htmlFor={checkboxId} aria-label="Close panel" className="drawer-overlay"></label>
                {open && (
                    <aside
                        ref={panelRef}
                        aria-labelledby={labelledBy}
                        className="flex h-full w-[27.5rem] max-w-[90vw] flex-col bg-base-100 rounded-l-box"
                    >
                        {panel}
                    </aside>
                )}
            </div>
        </div>
    )
}
