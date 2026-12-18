import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// chat-start puts the bubble on the left (other person); chat-end on the right (the user).
function StartAndEndVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            <div className="chat chat-start">
                <div className="avatar avatar-placeholder chat-image">
                    <div className="w-10 rounded-full bg-neutral text-neutral-content">
                        <span className="text-sm">AI</span>
                    </div>
                </div>
                <div className="chat-bubble">Hello! How can I help you today?</div>
            </div>
            <div className="chat chat-end">
                <div className="avatar avatar-placeholder chat-image">
                    <div className="w-10 rounded-full bg-primary text-primary-content">
                        <span className="text-sm">ME</span>
                    </div>
                </div>
                <div className="chat-bubble">I would like to see my open tickets.</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble">Sure, I found three. Do you want the details?</div>
            </div>
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-neutral">Neutral</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-primary">Primary</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-secondary">Secondary</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-accent">Accent</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-info">Info</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-success">Success</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-warning">Warning</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-error">Error</div>
            </div>
        </div>
    )
}

function HeaderAndFooterVariation(): JSX.Element {
    return (
        <div className="flex flex-col">
            <div className="chat chat-end">
                <div className="chat-header">
                    Maya
                    <time className="text-xs opacity-50">12:45</time>
                </div>
                <div className="chat-bubble">Sent the report. Let me know what you think.</div>
                <div className="chat-footer opacity-50">Delivered</div>
            </div>
            <div className="chat chat-start">
                <div className="chat-header">
                    Sam
                    <time className="text-xs opacity-50">12:46</time>
                </div>
                <div className="chat-bubble chat-bubble-success">Looks good, approved.</div>
                <div className="chat-footer opacity-50">Seen</div>
            </div>
        </div>
    )
}

const chatBubble: PlaygroundComponent = {
    slug: 'chat-bubble',
    name: 'Chat bubble',
    category: 'Data display',
    summary: 'A message in a conversation. Chat bubbles are pure CSS: no JavaScript is needed.',
    docsUrl: 'https://daisyui.com/components/chat-bubble/',
    variations: [
        {
            slug: 'start-and-end',
            name: 'Start and end',
            description: 'chat-start aligns left, chat-end aligns right.',
            Render: StartAndEndVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'chat-bubble-<color> paints the bubble with a daisyUI color.',
            Render: ColorsVariation,
        },
        {
            slug: 'header-and-footer',
            name: 'Header and footer',
            description:
                'chat-header sits above the bubble, chat-footer below it. Both are for status text such as a name or a time.',
            Render: HeaderAndFooterVariation,
        },
    ],
}

export default chatBubble
