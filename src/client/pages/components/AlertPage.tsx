import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Each variant is a full class string, so Tailwind sees every class (no template-built names).
const VARIANTS = [
    { label: 'Info', className: 'alert alert-info', path: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', message: 'New software update available.' },
    { label: 'Success', className: 'alert alert-success', path: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', message: 'Your purchase has been confirmed.' },
    { label: 'Warning', className: 'alert alert-warning', path: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', message: 'Your disk space is almost full.' },
    { label: 'Error', className: 'alert alert-error', path: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z', message: 'Changes could not be saved.' },
]

const STYLES = [
    { label: 'Default', className: 'alert alert-info' },
    { label: 'Soft', className: 'alert alert-soft alert-info' },
    { label: 'Outline', className: 'alert alert-outline alert-info' },
    { label: 'Dash', className: 'alert alert-dash alert-info' },
]

function Icon({ path }: { path: string }): JSX.Element {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
        </svg>
    )
}

export default function AlertPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Alert</h1>
                <p className="text-base-content/70">
                    A short message that tells the user something important. The colour comes from the variant class, and the
                    layout is plain CSS, so this page needs no JavaScript.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/alert/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Alert documentation
                </a>
            </div>

            <DemoSection title="Variants" description="Info, success, warning and error, each with an icon.">
                <div className="flex flex-col gap-3">
                    {VARIANTS.map((variant) => (
                        <div key={variant.label} role="alert" className={variant.className}>
                            <Icon path={variant.path} />
                            <span>{variant.message}</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="Without an icon" description="The message alone, in each colour.">
                <div className="flex flex-col gap-3">
                    <div role="alert" className="alert alert-info">
                        <span>Info: a new version is available.</span>
                    </div>
                    <div role="alert" className="alert alert-success">
                        <span>Success: the file was uploaded.</span>
                    </div>
                    <div role="alert" className="alert alert-warning">
                        <span>Warning: the session expires in 5 minutes.</span>
                    </div>
                    <div role="alert" className="alert alert-error">
                        <span>Error: the request failed.</span>
                    </div>
                </div>
            </DemoSection>

            <DemoSection title="Styles" description="Default is filled. Soft, outline and dash change the surface, not the meaning.">
                <div className="flex flex-col gap-3">
                    {STYLES.map((style) => (
                        <div key={style.label} role="alert" className={style.className}>
                            <Icon path={VARIANTS[0].path} />
                            <span>{style.label} alert</span>
                        </div>
                    ))}
                </div>
            </DemoSection>

            <DemoSection title="With actions" description="Buttons sit inside the alert, on the right on wide screens.">
                <div role="alert" className="alert alert-warning flex-col sm:flex-row">
                    <Icon path={VARIANTS[2].path} />
                    <div className="flex-1">
                        <h3 className="font-bold">Unsaved changes</h3>
                        <div className="text-xs">Leaving this page will discard your edits.</div>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" className="btn btn-sm">
                            Discard
                        </button>
                        <button type="button" className="btn btn-sm btn-primary">
                            Keep editing
                        </button>
                    </div>
                </div>
            </DemoSection>
        </div>
    )
}
