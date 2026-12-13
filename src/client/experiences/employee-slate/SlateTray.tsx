import { useEffect, useRef, useState } from 'react'
import type { JSX, ReactNode } from 'react'
import { SlateIcon } from './icons'
import type { SlateTrayId } from './nav'
import type { SlateNotification } from './data'

// The tray beside the rail: Chat history or Notifications. It is absolutely positioned against the experience root.
// Opening wipes the content in from the left (the inner wrapper animates clip-path). Closing fades the panel out (opacity)
// and unmounts it after FADE_MS. Reopening during the fade cancels the unmount. Reduced motion skips both.
const FADE_MS = 250
const HEADER = 'flex h-16 shrink-0 items-center justify-between px-4'

function classes(...parts: Array<string | false | null | undefined>): string {
    return parts.filter(Boolean).join(' ')
}

function reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// The inner wrapper. It mounts with the wipe closed and opens on the next frame, so the browser sees the closed state
// first and the transition runs. The reflow read makes the browser compute that closed state before the change.
function Wipe({ children }: { children: ReactNode }): JSX.Element {
    const [revealed, setRevealed] = useState(reducedMotion)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (revealed) return
        void ref.current?.offsetWidth
        const frame = requestAnimationFrame(() => setRevealed(true))
        return () => cancelAnimationFrame(frame)
    }, [revealed])

    return (
        <div
            ref={ref}
            className={
                revealed
                    ? 'flex h-full w-full flex-col transition-[clip-path] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none [clip-path:inset(0)]'
                    : 'flex h-full w-full flex-col transition-[clip-path] duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none [clip-path:inset(0_100%_0_0)]'
            }
        >
            {children}
        </div>
    )
}

export default function SlateTray(props: {
    id: SlateTrayId | null
    railWidth: 52 | 288
    onClose: () => void
    notifications: SlateNotification[]
    onMarkAllRead: () => void
    onNewChat: () => void
}): JSX.Element | null {
    const { id, railWidth, onClose, notifications, onMarkAllRead, onNewChat } = props

    // `shown` is the tray whose content is mounted. It keeps the last open tray while the panel fades out.
    const [shown, setShown] = useState<SlateTrayId | null>(id)
    const [fading, setFading] = useState(false)
    const [prevId, setPrevId] = useState(id)

    // Adjust state while rendering when the requested tray changes, so the content never lags a frame behind the click.
    if (id !== prevId) {
        setPrevId(id)
        if (id !== null) {
            setShown(id)
            setFading(false)
        } else if (reducedMotion()) {
            setShown(null)
        } else {
            setFading(true)
        }
    }

    useEffect(() => {
        if (!fading) return
        const timer = window.setTimeout(() => setShown(null), FADE_MS)
        return () => window.clearTimeout(timer)
    }, [fading])

    // Escape closes the open tray. A user menu open at the same time takes the Escape first (see SlateUserMenu).
    useEffect(() => {
        if (id === null) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [id, onClose])

    if (shown === null) return null

    const isNotifications = shown === 'notifications'
    const label = isNotifications ? 'Notifications' : 'Chat history'
    // The tablet overlay (769-1024px) keeps the tray at the 52px rail, even when the sidebar is expanded.
    const rail = railWidth === 288 ? 'left-[18rem] max-[1024px]:left-[52px]' : 'left-[52px]'
    const panelBase =
        'absolute inset-y-0 z-[1000] w-[22rem] max-[768px]:left-0 max-[768px]:w-full bg-base-300 border-r border-es-divider shadow-[10px_0_15px_-3px_rgba(0,0,0,0.1)] transition-opacity duration-250 ease-[cubic-bezier(0.3,0,0.29,1)] motion-reduce:transition-none'

    return (
        <div role="dialog" aria-label={label} className={classes(panelBase, rail, fading ? 'opacity-0' : 'opacity-100')}>
            <Wipe key={shown}>
                {isNotifications ? (
                    <NotificationsContent notifications={notifications} onClose={onClose} onMarkAllRead={onMarkAllRead} />
                ) : (
                    <ChatContent onClose={onClose} onNewChat={onNewChat} />
                )}
            </Wipe>
        </div>
    )
}

function CloseButton({ onClose }: { onClose: () => void }): JSX.Element {
    return (
        <button type="button" aria-label="Close" className="btn btn-ghost btn-circle btn-sm" onClick={onClose}>
            <SlateIcon name="close" />
        </button>
    )
}

function ChatContent({ onClose, onNewChat }: { onClose: () => void; onNewChat: () => void }): JSX.Element {
    return (
        <>
            <div className={HEADER}>
                <h2 className="text-lg font-normal">Chat history</h2>
                <CloseButton onClose={onClose} />
            </div>
            <div className="px-3">
                <button type="button" className="btn btn-ghost btn-sm justify-start text-secondary-content" onClick={onNewChat}>
                    <SlateIcon name="pencil" />
                    New Chat
                </button>
            </div>
            <p className="flex flex-1 items-center justify-center text-sm text-secondary-content">No chat yet</p>
        </>
    )
}

function NotificationsContent({
    notifications,
    onClose,
    onMarkAllRead,
}: {
    notifications: SlateNotification[]
    onClose: () => void
    onMarkAllRead: () => void
}): JSX.Element {
    return (
        <>
            <div className={HEADER}>
                <h2 className="text-lg font-normal">Notifications</h2>
                <div className="flex items-center gap-1">
                    <div className="dropdown dropdown-end">
                        <button type="button" aria-label="More options" className="btn btn-ghost btn-circle btn-sm">
                            <SlateIcon name="kebab" />
                        </button>
                        <div tabIndex={0} className="dropdown-content z-[1] mt-1 w-48 rounded-box bg-base-100 p-2 shadow-lg">
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm w-full justify-start"
                                onClick={(event) => {
                                    onMarkAllRead()
                                    event.currentTarget.blur()
                                }}
                            >
                                Mark all as read
                            </button>
                        </div>
                    </div>
                    <CloseButton onClose={onClose} />
                </div>
            </div>
            {notifications.length === 0 ? (
                <p className="flex flex-1 items-center justify-center px-4 text-center text-sm text-secondary-content">
                    You don&apos;t have any notifications yet.
                </p>
            ) : (
                <ul className="flex-1 overflow-y-auto px-3 pb-3">
                    {notifications.map((item) => (
                        <li key={item.id} className="flex gap-3 rounded-box p-3 hover:bg-secondary">
                            {item.unread && <span className="status status-primary mt-2" aria-label="Unread" />}
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium">{item.title}</p>
                                <p className="text-sm text-secondary-content">{item.body}</p>
                                <p className="text-xs text-secondary-content">{item.time}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}
