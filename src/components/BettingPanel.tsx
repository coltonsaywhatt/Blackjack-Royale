import type { DragEvent } from 'react';
import { GamePhase } from '../game/blackjack';
import { TableRules } from '../hooks/useBlackjackGame';

interface Props {
  phase: GamePhase;
  bet: number;
  chips: number;
  canClaimDailyBonus: boolean;
  dailyBonusAmount: number;
  rules: TableRules;
  adjustBet: (amount: number) => void;
  claimDailyBonus: () => void;
  setRules: (rules: TableRules) => void;
  setExactBet: (amount: number) => void;
  startRound: () => void;
  nextRound: () => void;
}

const denominations = [10, 25, 50, 100];

export const BettingPanel = ({
  phase,
  bet,
  chips,
  canClaimDailyBonus,
  dailyBonusAmount,
  rules,
  adjustBet,
  claimDailyBonus,
  setRules,
  setExactBet,
  startRound,
  nextRound,
}: Props) => {
  const canBet = phase === 'betting' || phase === 'roundOver';
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, value: number) => {
    event.dataTransfer.setData('text/plain', String(value));
    event.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!canBet) return;
    const value = Number(event.dataTransfer.getData('text/plain'));
    if (Number.isFinite(value)) adjustBet(value);
  };

  return (
    <section className="glass-panel p-4" aria-label="Betting controls">
      <div className="flex items-center justify-between">
        <h2 className="panel-title">Betting</h2>
        <span className="text-sm text-white/55">{chips} chips</span>
      </div>

      <div
        className="mt-4 rounded-2xl border border-dashed border-amber-200/30 bg-black/25 p-4 text-center transition hover:border-amber-200/60 hover:bg-amber-200/5"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        <p className="text-xs uppercase tracking-[0.24em] text-amber-100/70">Current bet</p>
        <p className="mt-1 font-display text-4xl text-amber-100">{bet}</p>
        <p className="mt-1 text-xs text-white/45">Drag chips here or tap denominations</p>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {denominations.map((value) => (
          <button
            key={value}
            type="button"
            draggable={canBet}
            disabled={!canBet}
            onClick={() => adjustBet(value)}
            onDragStart={(event) => handleDragStart(event, value)}
            className="chip-button"
          >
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

      <button
        type="button"
        onClick={claimDailyBonus}
        disabled={!canClaimDailyBonus}
        className="secondary-button mt-3 w-full px-3 py-2 text-sm"
      >
        {canClaimDailyBonus ? `Claim daily ${dailyBonusAmount}` : 'Daily bonus claimed'}
      </button>

      <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/50">Table rules</p>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm text-white/75">
          <span>Insurance</span>
          <input
            type="checkbox"
            checked={rules.insurance}
            onChange={(event) => setRules({ ...rules, insurance: event.target.checked })}
            className="size-5 accent-amber-300"
          />
        </label>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm text-white/75">
          <span>Surrender</span>
          <input
            type="checkbox"
            checked={rules.surrender}
            onChange={(event) => setRules({ ...rules, surrender: event.target.checked })}
            className="size-5 accent-amber-300"
          />
        </label>
      </div>
    </section>
  );
};
