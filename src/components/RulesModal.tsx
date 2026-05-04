import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const RulesModal = ({ open, onClose }: Props) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="rules-title">
      <div className="max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-200/20 bg-[#07130f]/95 p-5 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="rules-title" className="font-display text-3xl text-amber-100">How it works</h2>
            <p className="mt-2 text-white/65">Get closer to 21 than the dealer without going over.</p>
          </div>
          <button type="button" onClick={onClose} className="icon-button" aria-label="Close rules">
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ['Blackjack', 'An ace plus a 10-value card on the deal pays 3:2 unless the dealer also has blackjack.'],
            ['Dealer rule', 'The dealer reveals the hidden card after you stand and hits until reaching 17 or higher.'],
            ['Aces', 'Aces automatically count as 11 when safe, then convert to 1 to prevent busting.'],
            ['Double down', 'Double your bet, take exactly one card, then stand automatically.'],
            ['Insurance', 'Optional table rule. If the dealer shows an ace, wager half your bet against dealer blackjack.'],
            ['Surrender', 'Optional table rule. On your first decision, forfeit the hand and recover half your bet.'],
            ['Daily bonus', 'Claim one local bonus per day when you want extra chips without resetting progress.'],
            ['Payouts', 'Normal wins pay 1:1, blackjack pays 3:2, pushes return the bet, and losses forfeit the bet.'],
            ['Shortcuts', 'Press H to hit, S to stand, and D to double down during your turn.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <h3 className="font-semibold text-amber-100">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
