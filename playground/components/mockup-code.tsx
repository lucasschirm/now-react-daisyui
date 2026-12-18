import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A copy of the first lines of src/client/styles/app.css. It is a string constant, not a runtime read of the file.
// If app.css changes, update this constant to match. docs/showcase-app.md says the same.
const appCssLines = [
    '@import "tailwindcss" source(none);',
    '@source "../**/*.{ts,tsx,html}";',
    '@plugin "daisyui" {',
    '  themes: light --default, dark --prefersdark;',
    '}',
    '',
    '',
    '/* ServiceNow Next Experience "Sand" theme (Lux), mapped to daisyUI. See docs/sand-theme.md for the token mapping. */',
    '@plugin "daisyui/theme" {',
    '  name: "sand";',
    '  color-scheme: light;',
    '  --color-base-100: rgb(255 255 255);',
    '  --color-base-200: rgb(244 243 241);',
]

// A code frame: each line is one <pre>, as in daisyUI's docs. The text is rendered as plain text, never as HTML.
function CodeFrame({ lines, className }: { lines: string[]; className: string }): JSX.Element {
    return (
        <div className={className}>
            {lines.map((line, index) => (
                <pre key={index}>
                    <code>{line}</code>
                </pre>
            ))}
        </div>
    )
}

function DefaultVariation(): JSX.Element {
    return <CodeFrame className="mockup-code" lines={appCssLines} />
}

function WithAPromptVariation(): JSX.Element {
    return (
        <div className="mockup-code">
            <pre data-prefix="$">
                <code>pnpm add -D daisyui@5</code>
            </pre>
            <pre data-prefix="$">
                <code>pnpm dev</code>
            </pre>
            <pre className="text-success" data-prefix=">">
                <code>Ready in 1.2s</code>
            </pre>
        </div>
    )
}

const mockupCode: PlaygroundComponent = {
    slug: 'mockup-code',
    name: 'Mockup Code',
    category: 'Mockup',
    summary:
        "A dark frame for code. Each line is one pre element. The snippet below is the first lines of this app's Tailwind entry, app.css, so the code on the page is the code that sets up the page.",
    docsUrl: 'https://daisyui.com/components/mockup-code/',
    variations: [
        {
            slug: 'default',
            name: 'Default',
            description: 'A code frame with the Tailwind entry lines.',
            Render: DefaultVariation,
        },
        {
            slug: 'with-a-prompt',
            name: 'With a prompt',
            description: 'Each pre can carry a prompt prefix. Here the shell command has a $ prompt.',
            Render: WithAPromptVariation,
        },
    ],
}

export default mockupCode
