import { useRef } from 'react'
import type { JSX, ReactNode, RefObject } from 'react'
import DemoSection from '../../components/DemoSection'

// The carousel is a horizontal scroll container with scroll snapping. The buttons scroll that container
// by one visible width. They are buttons, not hash anchors, because hash links would break the ?component= routing.
function ScrollButtons({ target }: { target: RefObject<HTMLDivElement | null> }): JSX.Element {
    const scrollBy = (direction: 1 | -1): void => {
        const element = target.current
        if (!element) return
        element.scrollBy({ left: direction * element.clientWidth, behavior: 'smooth' })
    }
    return (
        <div className="flex justify-center gap-2">
            <button type="button" className="btn btn-circle" aria-label="Previous slide" onClick={() => scrollBy(-1)}>
                ❮
            </button>
            <button type="button" className="btn btn-circle" aria-label="Next slide" onClick={() => scrollBy(1)}>
                ❯
            </button>
        </div>
    )
}

// Scrolls its children with buttons. Each demo owns its own ref.
function ControlledCarousel({
    className,
    children,
}: {
    className: string
    children: ReactNode
}): JSX.Element {
    const ref = useRef<HTMLDivElement>(null)
    return (
        <div className="flex flex-col gap-4">
            <div ref={ref} className={className}>
                {children}
            </div>
            <ScrollButtons target={ref} />
        </div>
    )
}

const slides = [
    { label: 'Slide 1', color: 'bg-primary text-primary-content' },
    { label: 'Slide 2', color: 'bg-secondary text-secondary-content' },
    { label: 'Slide 3', color: 'bg-accent text-accent-content' },
    { label: 'Slide 4', color: 'bg-info text-info-content' },
    { label: 'Slide 5', color: 'bg-success text-success-content' },
    { label: 'Slide 6', color: 'bg-warning text-warning-content' },
]

// Joins full literal class strings. Every class is written out in this file, so Tailwind sees all of them.
function slideClass(color: string, width: string): string {
    return ['grid h-48 place-items-center text-xl font-semibold', width, color].join(' ')
}

export default function CarouselPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Carousel</h1>
                <p className="text-base-content/70">
                    A horizontal scroll area for a row of items. The buttons scroll the carousel with JavaScript; the
                    carousel itself is CSS scroll snapping.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/carousel/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI carousel documentation
                </a>
            </div>

            <DemoSection title="Items" description="Several items in a row. Scroll them, or use the buttons.">
                <ControlledCarousel className="carousel carousel-center w-full gap-4 rounded-box bg-base-200 p-4">
                    {slides.map((slide) => (
                        <div key={slide.label} className="carousel-item">
                            <div className={slideClass(slide.color, 'w-64 rounded-box')}>
                                {slide.label}
                            </div>
                        </div>
                    ))}
                </ControlledCarousel>
            </DemoSection>

            <DemoSection title="Full-width item" description="Each item takes the whole width, so one item is visible at a time.">
                <ControlledCarousel className="carousel w-full rounded-box">
                    {slides.slice(0, 3).map((slide) => (
                        <div key={slide.label} className="carousel-item w-full">
                            <div className={slideClass(slide.color, 'w-full')}>
                                {slide.label}
                            </div>
                        </div>
                    ))}
                </ControlledCarousel>
            </DemoSection>
        </div>
    )
}
