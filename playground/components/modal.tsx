import { useRef } from 'react'
import type { JSX, MouseEvent } from 'react'
import type { PlaygroundComponent } from '../registry'

// The modal is a native <dialog> with daisyUI's `modal` class. The button calls showModal(), which puts the dialog in
// the top layer and gives it the browser's own Escape handling. The backdrop is the dialog itself (daisyUI draws it
// around .modal-box), so a click whose target is the dialog, not the box, is a backdrop click and closes it.
function BasicModalVariation(): JSX.Element {
    const dialogRef = useRef<HTMLDialogElement>(null)

    function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
        if (event.target === event.currentTarget) event.currentTarget.close()
    }

    return (
        <>
            <div>
                <button type="button" className="btn btn-primary" onClick={() => dialogRef.current?.showModal()}>
                    Open modal
                </button>
            </div>
            <dialog ref={dialogRef} className="modal" aria-labelledby="modal-demo-title" onClick={onDialogClick}>
                <div className="modal-box">
                    <button
                        type="button"
                        className="btn btn-sm btn-circle btn-ghost absolute top-2 right-2"
                        aria-label="Close"
                        onClick={() => dialogRef.current?.close()}
                    >
                        X
                    </button>
                    <h3 id="modal-demo-title" className="text-lg font-bold">
                        Modal title
                    </h3>
                    <p className="py-4">Press Escape, click the backdrop, or use a button to close this dialog.</p>
                    <div className="modal-action">
                        <button type="button" className="btn" onClick={() => dialogRef.current?.close()}>
                            Close
                        </button>
                    </div>
                </div>
            </dialog>
        </>
    )
}

const modal: PlaygroundComponent = {
    slug: 'modal',
    name: 'Modal',
    category: 'Actions',
    summary:
        'A dialog on top of the page. The open and close behaviour comes from the native dialog element, so the page needs JavaScript to call showModal() and close().',
    docsUrl: 'https://daisyui.com/components/modal/',
    variations: [
        {
            slug: 'basic-modal',
            name: 'Basic modal',
            description:
                'Open the modal. It closes with the X button, the Close button, a click on the backdrop, or Escape.',
            Render: BasicModalVariation,
        },
    ],
}

export default modal
