import { useEffect } from 'react'
import type { ReactNode, JSX } from 'react'

// The drawer host: a daisyUI drawer that wraps the whole page, with the details panel on the right.
// This is the placeholder body; the panel content comes in through `panel`.
type DetailDrawerProps = { open: boolean; onClose: () => void; labelledBy?: string; children: ReactNode; panel: ReactNode }

const DRAWER_ID = 'dashboard-drawer'

export default function DetailDrawer({ open, onClose, labelledBy, children, panel }: DetailDrawerProps): JSX.Element {
    useEffect(() => {
        if (!open) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [open, onClose])

    return (
        <div className="drawer drawer-end">
            <input
                id={DRAWER_ID}
                type="checkbox"
                className="drawer-toggle"
                checked={open}
                onChange={(event) => {
                    if (!event.target.checked) onClose()
                }}
            />
            <div className="drawer-content min-w-0">{children}</div>
            <div className="drawer-side z-[9998]">
                <label htmlFor={DRAWER_ID} aria-label="Close panel" className="drawer-overlay"></label>
                {open && (
                    <aside
                        aria-label="Details panel"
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
