import { useId } from 'react';
import { Spade } from 'lucide-react';
import type { Card } from '@/types/blackjack';
import { PlayingCard } from './PlayingCard';

interface HandProps {
  readonly title: string;
  readonly cards: readonly Card[];
  /** Índice de la carta que se muestra boca abajo, si la hay. */
  readonly hiddenIndex?: number;
  readonly active?: boolean;
}

export const Hand = ({ title, cards, hiddenIndex, active = false }: HandProps) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="space-y-3 lg:space-y-1">
      <h2
        id={headingId}
        className={`text-xs font-semibold uppercase tracking-[0.25em] ${
          active ? 'text-gold' : 'text-cream/70'
        }`}
      >
        {title}
      </h2>

      <div className="flex min-h-28 flex-wrap items-center justify-center gap-2 sm:min-h-40 lg:min-h-28 lg:flex-nowrap lg:gap-1">
        {cards.length === 0 ? (
          <div className="flex h-28 w-20 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-cream/20 bg-felt-dark/30 text-cream/30 sm:h-40 sm:w-28 lg:h-28 lg:w-20 lg:gap-1">
            <Spade aria-hidden="true" className="size-8" />
            <span className="text-[0.65rem] uppercase tracking-wider">Sin cartas</span>
          </div>
        ) : (
          cards.map((card, index) => (
            <PlayingCard
              key={`${card.id}-${index === hiddenIndex ? 'hidden' : 'visible'}`}
              card={card}
              hidden={index === hiddenIndex}
              dealDelayMs={Math.min(index, 6) * 70}
            />
          ))
        )}
      </div>
    </section>
  );
};
