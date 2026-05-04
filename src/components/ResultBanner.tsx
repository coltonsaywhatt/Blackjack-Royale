import { GamePhase, RoundOutcome, outcomeLabel } from '../game/blackjack';

interface Props {
  outcome: RoundOutcome | null;
  activeBet: number;
  phase: GamePhase;
  className?: string;
}

export const ResultBanner = ({ outcome, activeBet, phase, className = '' }: Props) => {
  const label = outcome ? outcomeLabel(outcome) : phase === 'playerTurn' ? 'Your move' : phase === 'dealerTurn' ? 'Dealer drawing' : 'Place a bet';
  return (
    <div className={`rounded-full border border-amber-200/25 bg-black/40 px-4 py-2 text-center text-sm font-semibold text-amber-50 shadow-glow backdrop-blur ${className}`}>
      {label}
      {activeBet > 0 && <span className="ml-2 text-amber-200/75">· {activeBet}</span>}
    </div>
  );
};
