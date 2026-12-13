import { Fragment, useState } from 'react'
import type { JSX } from 'react'
import DemoSection from '../../components/DemoSection'

// Each star is a radio input styled as a star mask. The chosen rating is kept in React state and shown below.
function StarRating({ name, className, starClass, initial }: { name: string; className: string; starClass: string; initial: number }): JSX.Element {
    const [value, setValue] = useState(initial)
    const stars = [1, 2, 3, 4, 5]
    return (
        <div className="flex flex-col items-start gap-2">
            <div className={className}>
                <input
                    type="radio"
                    name={name}
                    className="rating-hidden"
                    aria-label="No rating"
                    checked={value === 0}
                    onChange={() => setValue(0)}
                />
                {stars.map((star) => (
                    <input
                        key={star}
                        type="radio"
                        name={name}
                        className={starClass}
                        aria-label={`${star} star${star === 1 ? '' : 's'}`}
                        checked={value === star}
                        onChange={() => setValue(star)}
                    />
                ))}
            </div>
            <p className="text-sm text-base-content/70">Value: {value} of 5</p>
        </div>
    )
}

// Half stars use two radios per star: the left half is the lower value and the right half is the full value.
// The half classes are passed in as full strings, so no class name is built at runtime.
function HalfStarRating({
    name,
    className,
    leftClass,
    rightClass,
    initial,
}: {
    name: string
    className: string
    leftClass: string
    rightClass: string
    initial: number
}): JSX.Element {
    const [value, setValue] = useState(initial)
    const stars = [1, 2, 3, 4, 5]
    return (
        <div className="flex flex-col items-start gap-2">
            <div className={className}>
                <input
                    type="radio"
                    name={name}
                    className="rating-hidden"
                    aria-label="No rating"
                    checked={value === 0}
                    onChange={() => setValue(0)}
                />
                {stars.map((star) => (
                    <Fragment key={star}>
                        <input
                            type="radio"
                            name={name}
                            className={leftClass}
                            aria-label={`${star - 0.5} stars`}
                            checked={value === star - 0.5}
                            onChange={() => setValue(star - 0.5)}
                        />
                        <input
                            type="radio"
                            name={name}
                            className={rightClass}
                            aria-label={`${star} stars`}
                            checked={value === star}
                            onChange={() => setValue(star)}
                        />
                    </Fragment>
                ))}
            </div>
            <p className="text-sm text-base-content/70">Value: {value} of 5</p>
        </div>
    )
}

export default function RatingPage(): JSX.Element {
    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold">Rating</h1>
                <p className="text-base-content/70">
                    A rating is a row of stars. Each star is a radio button, so the keyboard and screen readers work the same
                    way as a radio group. Each rating here is controlled by React state, and its value is shown below it.
                </p>
                <a
                    className="link link-primary w-fit"
                    href="https://daisyui.com/components/rating/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    daisyUI Rating documentation
                </a>
            </div>

            <DemoSection title="Default" description="Five stars. Click a star to set the rating.">
                <StarRating name="rating-default" className="rating" starClass="mask mask-star-2 bg-orange-400" initial={3} />
            </DemoSection>

            <DemoSection title="Sizes" description="xs to xl. The size class goes on the rating container.">
                <div className="flex flex-col gap-4">
                    <StarRating name="rating-xs" className="rating rating-xs" starClass="mask mask-star-2 bg-orange-400" initial={1} />
                    <StarRating name="rating-sm" className="rating rating-sm" starClass="mask mask-star-2 bg-orange-400" initial={2} />
                    <StarRating name="rating-md" className="rating rating-md" starClass="mask mask-star-2 bg-orange-400" initial={3} />
                    <StarRating name="rating-lg" className="rating rating-lg" starClass="mask mask-star-2 bg-orange-400" initial={4} />
                    <StarRating name="rating-xl" className="rating rating-xl" starClass="mask mask-star-2 bg-orange-400" initial={5} />
                </div>
            </DemoSection>

            <DemoSection title="Colors" description="The star color comes from a Tailwind background utility.">
                <div className="flex flex-col gap-4">
                    <StarRating name="rating-yellow" className="rating" starClass="mask mask-star-2 bg-yellow-400" initial={4} />
                    <StarRating name="rating-red" className="rating" starClass="mask mask-star-2 bg-red-500" initial={2} />
                    <StarRating name="rating-green" className="rating" starClass="mask mask-star-2 bg-green-500" initial={5} />
                </div>
            </DemoSection>

            <DemoSection title="Half stars" description="rating-half with two radios per star, so a rating can be half a star.">
                <HalfStarRating
                    name="rating-half"
                    className="rating rating-half"
                    leftClass="mask mask-star-2 mask-half-1 bg-orange-400"
                    rightClass="mask mask-star-2 mask-half-2 bg-orange-400"
                    initial={3.5}
                />
            </DemoSection>
        </div>
    )
}
