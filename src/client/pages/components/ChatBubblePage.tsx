import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// chat-start puts the bubble on the left (other person); chat-end on the right (the user).
export default function ChatBubblePage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Chat bubble</h1>
                <p className="text-base-content/70">
                    A message in a conversation. Chat bubbles are pure CSS: no JavaScript is needed.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/chat-bubble/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI chat bubble documentation
                </a>
            </div>

            <DemoSection title="Start and end" description="chat-start aligns left, chat-end aligns right.">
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
            </DemoSection>

            <DemoSection title="Colors" description="chat-bubble-<color> paints the bubble with a daisyUI color.">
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
            </DemoSection>

            <DemoSection
                title="Header and footer"
                description="chat-header sits above the bubble, chat-footer below it. Both are for status text such as a name or a time."
            >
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
            </DemoSection>
        </div>
    )
}
