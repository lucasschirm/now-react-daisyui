import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A copy of the first lines of src/client/styles/app.css. It is a string constant, not a runtime read of the file.
// If app.css changes, update this constant to match. docs/showcase-app.md says the same.
const appCssLines = [
    '@import "tailwindcss" source(none);',
    '@source "../**/*.{ts,tsx,html}";',
    '/* The default theme is Sand, and Sand dark when the browser prefers dark: the sand and sand-dark blocks below carry',
    '   default and prefersdark. light and dark are only used when picked. See docs/sand-theme.md, "Default theme". */',
    '@plugin "daisyui" {',
    '  themes: light, dark;',
    '}',
    '',
    '/* daisyUI\'s built-in dark theme has a near-black neutral (oklch 14%) on a dark base, so everything that draws neutral on',
    '   the page itself (badge-soft text, link-neutral, status-neutral, neutral field borders) cannot be read. In a dark theme',
    '   neutral is the light tone and neutral-content the dark one, as in sand-dark (docs/sand-theme.md). These are dark\'s own',
    '   two values, swapped. The rest of dark is inherited. See docs/sand-theme.md, "Neutral in the dark themes". */',
    '@plugin "daisyui/theme" {',
    '  name: "dark";',
    '  color-scheme: dark;',
    '  --color-neutral: oklch(92% 0.004 286.32);',
    '  --color-neutral-content: oklch(14% 0.005 285.823);',
    '}',
    '',
    '/* ServiceNow Lux (AIUX) Employee Slate theme, captured from /aiux/employeeslate on 2026-12-13. See docs/sand-theme.md. */',
    '@plugin "daisyui/theme" {',
    '  name: "sand";',
    '  default: true;',
    '  color-scheme: light;',
    '  --color-base-100: #ffffff;',
    '  --color-base-200: #f4f3f0;',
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
