import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

const TOAST_MS = 3000

type ToastItem = { id: number; message: string }

// daisyUI's toast is position: fixed, so it sits in a viewport corner. That is the intended behaviour here: the
// toasts appear in the bottom-right corner of the screen, not inside this card. The timers are kept in a ref, so each
// one can be cleared when its toast is removed or when the page unmounts.
function AddAToastVariation(): JSX.Element {
    const [toasts, setToasts] = useState<ToastItem[]>([])
    const nextId = useRef(1)
    const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

    useEffect(() => {
        const pending = timers.current
        return () => {
            pending.forEach((timer) => clearTimeout(timer))
            pending.clear()
        }
    }, [])

    function addToast() {
        const id = nextId.current
        nextId.current += 1
        setToasts((items) => [...items, { id, message: `Saved at ${new Date().toLocaleTimeString()}` }])
        const timer = setTimeout(() => {
            timers.current.delete(id)
            setToasts((items) => items.filter((item) => item.id !== id))
        }, TOAST_MS)
        timers.current.set(id, timer)
    }

    return (
        <>
            <div>
                <button type="button" className="btn btn-primary" onClick={addToast}>
                    Show toast
                </button>
            </div>
            {toasts.length > 0 && (
                <div className="toast toast-end toast-bottom" role="status" aria-live="polite">
                    {toasts.map((toast) => (
                        <div key={toast.id} className="alert alert-success">
                            <span>{toast.message}</span>
                        </div>
                    ))}
                </div>
            )}
        </>
    )
}

const toast: PlaygroundComponent = {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    summary:
        'A short message that appears on top of the page and goes away by itself. The page needs JavaScript to add and remove toasts.',
    docsUrl: 'https://daisyui.com/components/toast/',
    variations: [
        {
            slug: 'add-a-toast',
            name: 'Add a toast',
            description: `Each click adds a toast. It disappears after ${TOAST_MS / 1000} seconds. The toasts appear in the bottom-right corner of the screen, not in this card, because daisyUI positions the toast container fixed to the viewport.`,
            Render: AddAToastVariation,
        },
    ],
}

export default toast
