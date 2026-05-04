import { RotateCcw } from 'lucide-react';

interface Props {
  open: boolean;
  onRestart: () => void;
}

export const BankruptModal = ({ open, onRestart }: Props) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/65 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="bankrupt-title">
      <div className="relative w-full max-w-md overflow-hidden rounded-[1.75rem] border border-red-200/25 bg-[#090806]/95 p-6 text-center text-white shadow-2xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-300 via-amber-200 to-yellow-300" />
        <div className="mx-auto grid size-16 place-items-center rounded-full border border-amber-200/30 bg-amber-200/10 shadow-glow">
          <RotateCcw className="size-7 text-amber-100" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-amber-100/70">Out of chips</p>
        <h2 id="bankrupt-title" className="mt-2 font-display text-5xl text-amber-50">Start over?</h2>
        <p className="mt-3 text-sm leading-6 text-white/65">
          Your stack is empty. Start fresh with a new 1,000 chip bankroll and stay at the table.
        </p>
        <button type="button" onClick={onRestart} className="primary-button mt-6 w-full">
          Start over at table
        </button>
      </div>
    </div>
  );
};
