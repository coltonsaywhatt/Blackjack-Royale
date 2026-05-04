import { Card as CardModel, suitSymbols } from '../game/blackjack';

interface Props {
  card?: CardModel;
  hidden?: boolean;
  index?: number;
}

export const Card = ({ card, hidden = false, index = 0 }: Props) => {
  const red = card?.suit === 'hearts' || card?.suit === 'diamonds';

  return (
    <div
      className="playing-card animate-deal"
      style={{ animationDelay: `${index * 70}ms` }}
      aria-label={hidden || !card ? 'Face-down card' : `${card.rank} of ${card.suit}`}
    >
      <div className={`card-inner ${hidden || !card ? 'is-hidden' : ''}`}>
        <div className="card-face card-front">
          {card && (
            <>
              <div className={`flex flex-col items-start ${red ? 'text-red-600' : 'text-zinc-950'}`}>
                <span className="text-xl font-black leading-none">{card.rank}</span>
                <span className="text-2xl leading-none">{suitSymbols[card.suit]}</span>
              </div>
              <div className={`text-5xl ${red ? 'text-red-600' : 'text-zinc-950'}`}>{suitSymbols[card.suit]}</div>
              <div className={`flex rotate-180 flex-col items-start ${red ? 'text-red-600' : 'text-zinc-950'}`}>
                <span className="text-xl font-black leading-none">{card.rank}</span>
                <span className="text-2xl leading-none">{suitSymbols[card.suit]}</span>
              </div>
            </>
          )}
        </div>
        <div className="card-face card-back">
          <div className="grid size-full place-items-center rounded-xl border border-amber-100/30 bg-[radial-gradient(circle,rgba(244,190,87,.28),transparent_34%),linear-gradient(135deg,#2b0d13,#080707)]">
            <span className="font-display text-3xl text-amber-100">R</span>
          </div>
        </div>
      </div>
    </div>
  );
};
