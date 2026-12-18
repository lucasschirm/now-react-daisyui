import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// text-rotate is CSS only. The outer span is the window. The span inside it stacks the words, and daisyUI's keyframes
// slide that stack up one word at a time. The word count is set by the child count (up to six words).
function Rotator({ className, words }: { className: string; words: string[] }): JSX.Element {
    return (
        <span className={['text-rotate', className].join(' ')}>
            <span className="justify-items-center">
                {words.map((word) => (
                    <span key={word}>{word}</span>
                ))}
            </span>
        </span>
    )
}

const greetings = ['Hello', 'Bonjour', 'Hola', 'Ciao']
const sizes = [
    { label: 'Small', className: 'text-lg font-semibold' },
    { label: 'Medium', className: 'text-3xl font-bold' },
    { label: 'Large', className: 'text-6xl font-black' },
]

function WordsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            <p className="text-3xl font-bold">
                <Rotator className="text-primary" words={['Design', 'Build']} />
            </p>
            <p className="text-3xl font-bold">
                <Rotator className="text-secondary" words={greetings.slice(0, 2)} />
            </p>
            <p className="text-3xl font-bold">
                <Rotator className="text-accent" words={greetings} />
            </p>
        </div>
    )
}

function ColorsVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4 text-3xl font-bold">
            <p>
                <Rotator className="text-primary" words={['Fast', 'Clean']} />
            </p>
            <p>
                <Rotator className="text-success" words={['Secure', 'Simple']} />
            </p>
            <p>
                <Rotator className="text-error" words={['Bold', 'Loud']} />
            </p>
        </div>
    )
}

function SizesVariation(): JSX.Element {
    return (
        <div className="flex flex-col gap-4">
            {sizes.map((size) => (
                <p key={size.label}>
                    <Rotator className={size.className} words={['Ready', 'Set']} />
                </p>
            ))}
        </div>
    )
}

const textRotate: PlaygroundComponent = {
    slug: 'text-rotate',
    name: 'Text Rotate',
    category: 'Data display',
    summary:
        'Words that rotate in place, one after another. The animation is CSS only and pauses while the mouse is over the text. It respects reduced-motion settings.',
    docsUrl: 'https://daisyui.com/components/text-rotate/',
    variations: [
        {
            slug: 'words',
            name: 'Words',
            description: 'Two, four and six words. The animation loops through them in order.',
            Render: WordsVariation,
        },
        {
            slug: 'colors',
            name: 'Colors',
            description: 'The text takes its color from the parent.',
            Render: ColorsVariation,
        },
        {
            slug: 'sizes',
            name: 'Sizes',
            description: 'The height follows the font size, so the words stay on one line.',
            Render: SizesVariation,
        },
    ],
}

export default textRotate
