import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A window frame: a row of dots above the content, with no address bar.

function DefaultVariation(): JSX.Element {
    return (
        <div className="mockup-window border-base-300 bg-base-200 border">
            <div className="flex justify-center px-4 py-16">
                <button type="button" className="btn btn-primary">
                    Hello
                </button>
            </div>
        </div>
    )
}

function TextContentVariation(): JSX.Element {
    return (
        <div className="mockup-window border-base-300 bg-base-200 border">
            <div className="border-base-300 border-t p-6">
                <h3 className="text-xl font-bold">Settings</h3>
                <p className="text-base-content/70 mt-2">
                    A window frame holds any content. This block has a heading and a paragraph.
                </p>
            </div>
        </div>
    )
}

const mockupWindow: PlaygroundComponent = {
    slug: 'mockup-window',
    name: 'Mockup Window',
    category: 'Mockup',
    summary:
        'A desktop window frame with a row of dots above the content. Use it for an app or a dialog that is not in a browser.',
    docsUrl: 'https://daisyui.com/components/mockup-window/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A window frame with a centered button.',
            Render: DefaultVariation,
        },
        {
            slug: 'text-content',
            name: 'Text content',
            description: 'A window frame with a short text block.',
            Render: TextContentVariation,
        },
    ],
}

export default mockupWindow
