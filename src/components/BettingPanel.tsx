import { GamePhase } from '../game/blackjack';

interface Props {
  phase: GamePhase;
  bet: number;
  chips: number;
  adjustBet: (amount: number) => void;
  setExactBet: (amount: number) => void;
  startRound: () => void;
  nextRound: () => void;
}

const denominations = [10, 25, 50, 100];

export const BettingPanel = ({ phase, bet, chips, adjustBet, setExactBet, startRound, nextRound }: Props) => {
  const canBet = phase === 'betting' || phase === 'roundOver';
  return (
    <section className="glass-panel p-4" aria-label="Betting controls">
      <div className="flex items-center justify-between">
        <h2 className="panel-title">Betting</h2>
        <span className="text-sm text-white/55">{chips} chips</span>
      </div>

      <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-4 text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-amber-100/70">Current bet</p>
        <p className="mt-1 font-display text-4xl text-amber-100">{bet}</p>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {denominations.map((value) => (
          <button key={value} type="button" disabled={!canBet} onClick={() => adjustBet(value)} className="chip-button">
            +{value}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" disabled={!canBet} onClick={() => setExactBet(10)} className="secondary-button px-2 py-2 text-sm">
          Min
        </button>
        <button type="button" disabled={!canBet} onClick={() => setExactBet(Math.floor(chips / 2))} className="secondary-button px-2 py-2 text-sm">
          Half
        </button>
        <button type="button" disabled={!canBet} onClick={() => setExactBet(chips)} className="secondary-button px-2 py-2 text-sm">
          Max
        </button>
      </div>

      <button
        type="button"
        disabled={!canBet || chips <= 0}
        onClick={phase === 'roundOver' ? nextRound : startRound}
        className="primary-button mt-4 w-full"
      >
        {phase === 'roundOver' ? 'Start new round' : 'Deal cards'}
      </button>
    </section>
  );
};
