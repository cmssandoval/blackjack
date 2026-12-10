import type { Card } from '@/types/blackjack';
import { CARD_BACK_SRC, cardImageSrc, cardLabel } from '@/utils/cards';

interface PlayingCardProps {
  readonly card: Card;
  readonly hidden?: boolean;
}

export const PlayingCard = ({ card, hidden = false }: PlayingCardProps) => (
  <img
    src={hidden ? CARD_BACK_SRC : cardImageSrc(card.id)}
    alt={hidden ? 'Carta oculta de la banca' : cardLabel(card)}
    draggable={false}
    className="h-28 w-20 rounded-lg border border-black/10 bg-white object-contain shadow-lg shadow-black/40 sm:h-40 sm:w-28"
  />
);
