import { useEffect, useId, useRef, useState } from 'react'
import type { FocusEvent, FocusEventHandler, JSX, MouseEvent, MouseEventHandler } from 'react'
import { createPortal } from 'react-dom'

// One tooltip for the whole collapsed rail. The rail's middle section is a scroll box, and daisyUI's `tooltip` classes draw
// the tip as a pseudo-element inside the item, so the box clips it. This tooltip is a single `position: fixed` element on
// document.body, which no scroll box or overflow rule can clip. See docs/showcase-shell.md, "Rail tooltips".

export type TooltipBindings = {
    onMouseEnter: MouseEventHandler
    onMouseLeave: MouseEventHandler
    onFocus: FocusEventHandler
    onBlur: FocusEventHandler
    'aria-describedby'?: string
}

type Shown = { label: string; top: number; left: number }

// The tip sits 8px right of the item, and its vertical centre is the item's.
const GAP_PX = 8

export function useRailTooltip(enabled: boolean): { tooltip: JSX.Element | null; bind: (label: string) => TooltipBindings } {
    const id = useId()
    const [shown, setShown] = useState<Shown | null>(null)
    const enabledRef = useRef(enabled)
    const frame = useRef(0)

    useEffect(() => {
        enabledRef.current = enabled
        // The rail expanded: any tip on screen is stale, so it goes, and a pending show is dropped.
        if (!enabled) {
            cancelAnimationFrame(frame.current)
            setShown(null)
        }
    }, [enabled])

    useEffect(() => () => cancelAnimationFrame(frame.current), [])

    // The tip hides when the rail scrolls. The listener is on the window in the capture phase, so the scroll of any box
    // is seen, and the scroll event reaches it even though scroll events do not bubble.
    const open = shown !== null
    useEffect(() => {
        if (!open) return
        const hide = () => setShown(null)
        window.addEventListener('scroll', hide, true)
        return () => window.removeEventListener('scroll', hide, true)
    }, [open])

    // A show waits one animation frame. Focusing an item that is off-screen scrolls the rail, and that scroll event is
    // dispatched before the frame's callbacks. So the tip is placed after the rail has settled, and the scroll does not hide it.
    function schedule(label: string, target: Element) {
        cancelAnimationFrame(frame.current)
        frame.current = requestAnimationFrame(() => {
            if (!enabledRef.current) return
            const box = target.getBoundingClientRect()
            setShown({ label, top: box.top + box.height / 2, left: box.right + GAP_PX })
        })
    }

    function hide() {
        cancelAnimationFrame(frame.current)
        setShown(null)
    }

    function bind(label: string): TooltipBindings {
        return {
            onMouseEnter: (event: MouseEvent) => schedule(label, event.currentTarget),
            onMouseLeave: hide,
            onFocus: (event: FocusEvent) => schedule(label, event.currentTarget),
            onBlur: hide,
            'aria-describedby': shown?.label === label ? id : undefined,
        }
    }

    const tooltip =
        shown === null
            ? null
            : createPortal(
                  <div
                      id={id}
                      role="tooltip"
                      className="pointer-events-none fixed z-[10000] -translate-y-1/2 whitespace-nowrap rounded-field bg-neutral px-2 py-1 text-sm text-neutral-content"
                      style={{ top: shown.top, left: shown.left }}
                  >
                      {shown.label}
                  </div>,
                  document.body
              )

    return { tooltip, bind }
}
