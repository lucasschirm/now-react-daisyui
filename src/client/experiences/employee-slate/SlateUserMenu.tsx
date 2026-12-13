import { useEffect, useRef, useState } from 'react'
import type { JSX, KeyboardEvent } from 'react'
import { SlateIcon, type SlateIconName } from './icons'
import { USER } from './data'

// The user button at the foot of the rail, and the menu that opens above it. The menu closes on an outside click and
// on Escape. Its Escape is captured on window and stopped there, so an open tray stays open.
const ITEM = 'flex h-10 w-full items-center gap-2.5 rounded-field px-3 text-sm hover:bg-base-200'

function MenuItem(props: {
    icon: SlateIconName
    label: string
    role: 'menuitem' | 'menuitemcheckbox'
    onClick: () => void
    checked?: boolean
    children?: JSX.Element
}): JSX.Element {
    const { icon, label, role, onClick, checked, children } = props
    return (
        <button
            type="button"
            role={role}
            aria-checked={role === 'menuitemcheckbox' ? checked : undefined}
            className={ITEM}
            onClick={onClick}
        >
            <SlateIcon name={icon} />
            {label}
            {children}
        </button>
    )
}

export default function SlateUserMenu(props: {
    expanded: boolean
    scheme: 'light' | 'dark'
    onToggleScheme: () => void
    onExit: () => void
}): JSX.Element {
    const { expanded, scheme, onToggleScheme, onExit } = props
    const [open, setOpen] = useState(false)
    const wrapRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!open) return
        function onKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setOpen(false)
            buttonRef.current?.focus()
        }
        // Capture on window and stop there, so the Escape never reaches the tray's document listener.
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
    }, [open])

    useEffect(() => {
        if (!open) return
        function onMouseDown(event: MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', onMouseDown)
        return () => document.removeEventListener('mousedown', onMouseDown)
    }, [open])

    function onButtonKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        setOpen((value) => !value)
    }

    const dark = scheme === 'dark'

    return (
        <div ref={wrapRef} className={expanded ? 'relative w-full' : 'relative'}>
            {open && (
                <div role="menu" aria-label="User menu" className="absolute bottom-full left-0 mb-2 w-[13.5rem] rounded-2xl bg-base-100 p-2 shadow-lg z-[1001]">
                    <MenuItem icon="user" label="Profile" role="menuitem" onClick={() => setOpen(false)} />
                    <MenuItem icon="moon" label="Dark theme" role="menuitemcheckbox" checked={dark} onClick={onToggleScheme}>
                        <input type="checkbox" className="toggle toggle-sm ml-auto" tabIndex={-1} readOnly checked={dark} aria-hidden="true" />
                    </MenuItem>
                    <MenuItem icon="gear" label="Preferences" role="menuitem" onClick={() => setOpen(false)} />
                    <MenuItem icon="logout" label="Back to showcase" role="menuitem" onClick={onExit} />
                </div>
            )}
            <div
                ref={buttonRef}
                role="button"
                tabIndex={0}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={USER.full}
                data-tip={expanded ? undefined : USER.full}
                className={
                    expanded
                        ? 'flex w-full items-center gap-2.5 rounded-[9999px] py-1 pl-1 pr-3 cursor-pointer hover:bg-secondary'
                        : 'tooltip tooltip-right flex size-10 items-center justify-center rounded-[9999px] p-1 cursor-pointer hover:bg-secondary'
                }
                onClick={() => setOpen((value) => !value)}
                onKeyDown={onButtonKeyDown}
            >
                <div className="avatar avatar-placeholder">
                    <div className="w-8 rounded-full bg-neutral text-neutral-content">
                        <span className="text-xs">{USER.initials}</span>
                    </div>
                </div>
                {expanded && <span className="text-sm font-bold truncate">{USER.full}</span>}
            </div>
        </div>
    )
}
