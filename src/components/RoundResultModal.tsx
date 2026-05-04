import { Trophy, X } from 'lucide-react';
import type { RoundHistoryItem, RoundOutcome } from '../game/blackjack';
import { outcomeLabel } from '../game/blackjack';

interface Props {
  outcome: RoundOutcome | null;
  historyItem?: RoundHistoryItem;
  open: boolean;
  onClose: () => void;
  onNextRound: () => void;
}

const winOutcomes: RoundOutcome[] = ['blackjack', 'playerWin', 'dealerBust'];
const lossOutcomes: RoundOutcome[] = ['dealerWin', 'playerBust', 'surrender'];

export const RoundResultModal = ({ outcome, historyItem, open, onClose, onNextRound }: Props) => {
  if (!open || !outcome || !historyItem) return null;

  const won = winOutcomes.includes(outcome);
  const lost = lossOutcomes.includes(outcome);
  const profit = historyItem.payout - historyItem.bet;
  const title = won ? 'You won' : lost ? 'You lost' : 'Push';
  const tone = won ? 'from-emerald-300 via-amber-200 to-yellow-400' : lost ? 'from-red-300 via-rose-200 to-amber-200' : 'from-amber-100 via-white to-amber-200';

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="round-result-title">
      <div className="relative w-full max-w-md overflow-hidden rounded-[1.75rem] border border-amber-200/25 bg-[#090806]/95 p-5 text-white shadow-2xl">
        <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tone}`} />
        <button type="button" onClick={onClose} className="icon-button absolute right-4 top-4 size-9" aria-label="Close result">
          <X className="size-4" />
        </button>

        <div className="mx-auto grid size-16 place-items-center rounded-full border border-amber-200/30 bg-amber-200/10 shadow-glow">
          <Trophy className="size-7 text-amber-100" aria-hidden="true" />
        </div>

        <div className="mt-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-100/70">{outcomeLabel(outcome)}</p>
          <h2 id="round-result-title" className="mt-2 font-display text-5xl text-amber-50">{title}</h2>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Bet {historyItem.bet}. Paid {historyItem.payout}. {profit > 0 ? `Profit ${profit}.` : profit < 0 ? `Net ${profit}.` : 'Your bet came back.'}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-center">
          <Metric label="Bet" value={historyItem.bet} />
          <Metric label="Paid" value={historyItem.payout} />
          <Metric label="Net" value={profit > 0 ? `+${profit}` : profit} />
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onNextRound} className="primary-button flex-1">
            Start new round
          </button>
          <button type="button" onClick={onClose} className="secondary-button flex-1">
            Review table
          </button>
        </div>
      </div>
    </div>
  );
};

const Metric = ({ label, value }: { label: string; value: number | string }) => (
  <div>
    <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">{label}</p>
    <p className="mt-1 text-lg font-bold text-white">{value}</p>
  </div>
);
