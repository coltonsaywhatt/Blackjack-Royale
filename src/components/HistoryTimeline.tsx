import type { RoundHistoryItem } from '../game/blackjack';

interface Props {
  history: RoundHistoryItem[];
}

export const HistoryTimeline = ({ history }: Props) => (
  <section className="glass-panel flex max-h-[360px] flex-col p-4" aria-label="Recent round history">
    <h2 className="panel-title">Timeline</h2>
    <div className="mt-4 min-h-0 space-y-3 overflow-y-auto pr-1">
      {history.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/55">Your recent rounds will appear here once cards hit the table.</p>
      ) : (
        history.map((item, index) => (
          <div key={item.id} className="flex items-start gap-3">
            <span
              className={`mt-3 size-3 rounded-full shadow-lg ${
                item.payout > item.bet ? 'bg-emerald-300' : item.payout === item.bet ? 'bg-amber-200' : 'bg-red-300'
              }`}
              style={{ animationDelay: `${index * 90}ms` }}
            />
            <div className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
              <p className="truncate text-sm font-semibold text-white">{item.label}</p>
              <p className="text-xs text-white/45">Bet {item.bet} · Paid {item.payout}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {(item.steps ?? []).slice(0, 4).map((step) => (
                  <span key={step} className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-white/55">
                    {step}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </section>
);
