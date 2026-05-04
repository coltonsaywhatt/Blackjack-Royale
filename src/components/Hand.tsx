import { Card as CardModel } from '../game/blackjack';
import { Card } from './Card';

interface Props {
  label: string;
  cards: CardModel[];
  scoreLabel: string;
  hiddenSecondCard?: boolean;
  compact?: boolean;
}

export const Hand = ({ label, cards, scoreLabel, hiddenSecondCard = false, compact = false }: Props) => {
  const displayCards: Array<CardModel | undefined> = cards.length ? cards : Array.from({ length: 2 }, () => undefined);

  return (
    <section className="relative" aria-label={`${label} hand`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.28em] text-amber-100/80">{label}</h2>
          <p className="text-xs text-white/50">{cards.length ? `${cards.length} card${cards.length === 1 ? '' : 's'}` : 'Waiting'}</p>
        </div>
        <div className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-sm font-semibold text-white backdrop-blur">
          {scoreLabel}
        </div>
      </div>
      <div className={`flex min-h-[112px] items-center justify-center sm:min-h-[124px] ${compact ? '-space-x-10' : '-space-x-8 sm:-space-x-5'}`}>
        {displayCards.map((card, index) => (
          <Card key={card?.id ?? `${label}-${index}`} card={card} hidden={!card || (hiddenSecondCard && index === 1)} index={index} />
        ))}
      </div>
    </section>
  );
};
