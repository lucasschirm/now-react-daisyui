import type { JSX } from 'react'
import { CircleHelp } from 'lucide-react'
import type { HelpTopic, ScoreCard } from './incidents'

const PROGRESS_CLASS: Record<NonNullable<ScoreCard['progress']>['tone'], string> = {
    success: 'progress progress-success w-full',
    primary: 'progress progress-primary w-full',
}

export default function ScoreCards({ cards, onHelp }: { cards: ScoreCard[]; onHelp: (topic: HelpTopic) => void }): JSX.Element {
    return (
        <section aria-label="Score cards" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <article key={card.id} className="card bg-base-100 shadow">
                    <div className="card-body gap-3">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-col">
                                <h2 className="card-title">{card.title}</h2>
                                <p className="text-sm text-base-content/70">{card.subtitle}</p>
                            </div>
                            <button
                                type="button"
                                className="btn btn-ghost btn-circle btn-sm -mr-2 -mt-1"
                                aria-label={`About ${card.title}`}
                                onClick={() => onHelp(card.id)}
                            >
                                <CircleHelp size={18} aria-hidden="true" />
                            </button>
                        </div>
                        <p className="text-4xl font-bold">{card.value}</p>
                        {card.progress && (
                            <div className="flex flex-col gap-1.5">
                                <progress
                                    className={PROGRESS_CLASS[card.progress.tone]}
                                    value={card.progress.value}
                                    max={100}
                                    aria-label={`${card.title} progress`}
                                />
                                <span className="text-xs text-base-content/70">{card.progress.text}</span>
                            </div>
                        )}
                    </div>
                </article>
            ))}
        </section>
    )
}
