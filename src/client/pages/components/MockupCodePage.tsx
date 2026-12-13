import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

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

export default function MockupCodePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Mockup Code</h1>
                <p className="text-base-content/70">
                    A dark frame for code. Each line is one pre element. The snippet below is the first lines of this app's
                    Tailwind entry, app.css, so the code on the page is the code that sets up the page.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/mockup-code/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Mockup Code documentation
                </a>
            </div>

            <DemoSection title="Default" description="A code frame with the Tailwind entry lines.">
                <CodeFrame className="mockup-code" lines={appCssLines} />
            </DemoSection>

            <DemoSection title="With a prompt" description="Each pre can carry a prompt prefix. Here the shell command has a $ prompt.">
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
            </DemoSection>
        </div>
    )
}
