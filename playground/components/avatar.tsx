import type { JSX } from 'react'
import type { PlaygroundComponent } from '../registry'

// A small generated picture, inlined as a data URI so the page needs no external file.
const PORTRAIT_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
    '<rect width="100" height="100" fill="#f59e0b"/>' +
    '<circle cx="50" cy="40" r="18" fill="#7c2d12"/>' +
    '<path d="M18 100 Q50 52 82 100Z" fill="#7c2d12"/>' +
    '</svg>'
const PORTRAIT_SRC = `data:image/svg+xml,${encodeURIComponent(PORTRAIT_SVG)}`

function ImageVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end gap-4">
            <div className="avatar">
                <div className="w-24 rounded">
                    <img src={PORTRAIT_SRC} alt="Sample portrait" />
                </div>
            </div>
            <div className="avatar">
                <div className="w-16 rounded-full">
                    <img src={PORTRAIT_SRC} alt="Sample portrait, round" />
                </div>
            </div>
        </div>
    )
}

function PlaceholderVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-4">
            <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-neutral text-neutral-content">
                    <span className="text-xl">AB</span>
                </div>
            </div>
            <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-primary text-primary-content">
                    <span className="text-xl">CD</span>
                </div>
            </div>
            <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-secondary text-secondary-content">
                    <span className="text-xl">EF</span>
                </div>
            </div>
        </div>
    )
}

function MasksVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end gap-4">
            <div className="avatar">
                <div className="mask mask-squircle w-24">
                    <img src={PORTRAIT_SRC} alt="Squircle mask" />
                </div>
            </div>
            <div className="avatar">
                <div className="mask mask-hexagon w-24">
                    <img src={PORTRAIT_SRC} alt="Hexagon mask" />
                </div>
            </div>
            <div className="avatar">
                <div className="mask mask-star w-24">
                    <img src={PORTRAIT_SRC} alt="Star mask" />
                </div>
            </div>
        </div>
    )
}

function GroupVariation(): JSX.Element {
    return (
        <div className="avatar-group -space-x-6">
            <div className="avatar">
                <div className="w-12">
                    <img src={PORTRAIT_SRC} alt="Group member 1" />
                </div>
            </div>
            <div className="avatar">
                <div className="w-12">
                    <img src={PORTRAIT_SRC} alt="Group member 2" />
                </div>
            </div>
            <div className="avatar avatar-placeholder">
                <div className="w-12 bg-neutral text-neutral-content">
                    <span>+3</span>
                </div>
            </div>
        </div>
    )
}

function StatusVariation(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center gap-4">
            <div className="avatar avatar-online">
                <div className="w-16 rounded-full">
                    <img src={PORTRAIT_SRC} alt="Online" />
                </div>
            </div>
            <div className="avatar avatar-offline">
                <div className="w-16 rounded-full">
                    <img src={PORTRAIT_SRC} alt="Offline" />
                </div>
            </div>
        </div>
    )
}

const avatar: PlaygroundComponent = {
    slug: 'avatar',
    name: 'Avatar',
    category: 'Data display',
    summary: 'A picture or initials that represent a user. Avatars are pure CSS: no JavaScript is needed.',
    docsUrl: 'https://daisyui.com/components/avatar/',
    variations: [
        {
            slug: 'image',
            name: 'Image',
            description: 'The image fills a rounded box. The outer div sets the size.',
            Render: ImageVariation,
        },
        {
            slug: 'placeholder',
            name: 'Placeholder',
            description: 'Without an image, the avatar shows initials on a colored background.',
            Render: PlaceholderVariation,
        },
        {
            slug: 'masks',
            name: 'Masks',
            description: 'A mask clips the image to a shape. Add a mask class to the inner div.',
            Render: MasksVariation,
        },
        {
            slug: 'group',
            name: 'Group',
            description: 'avatar-group overlaps the avatars. Negative spacing and a border make the overlap visible.',
            Render: GroupVariation,
        },
        {
            slug: 'status',
            name: 'Status',
            description: 'avatar-online and avatar-offline add a status dot.',
            Render: StatusVariation,
        },
    ],
}

export default avatar
