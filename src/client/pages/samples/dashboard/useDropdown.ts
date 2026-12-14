import { useEffect, useRef, useState } from 'react'

// Open state for a daisyUI dropdown panel. Escape closes it (and can return focus to its trigger), and a mousedown
// outside the wrapper closes it. Same pattern as components/shell/ThemeControls.tsx.
export function useDropdown() {
    const [open, setOpen] = useState(false)
    const wrapRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setOpen(false)
            triggerRef.current?.focus()
        }
        function onMouseDown(event: MouseEvent) {
            if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false)
        }
        window.addEventListener('keydown', onKeyDown, true)
        document.addEventListener('mousedown', onMouseDown)
        return () => {
            window.removeEventListener('keydown', onKeyDown, true)
            document.removeEventListener('mousedown', onMouseDown)
        }
    }, [open])

    function close(restoreFocus = false) {
        setOpen(false)
        if (restoreFocus) triggerRef.current?.focus()
    }

    return {
        open,
        toggle: () => setOpen((value) => !value),
        close,
        wrapRef,
        triggerRef,
    }
}
