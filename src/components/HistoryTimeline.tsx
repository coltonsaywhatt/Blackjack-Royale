import { RoundHistoryItem } from '../game/blackjack';

interface Props {
  history: RoundHistoryItem[];
}

export const HistoryTimeline = ({ history }: Props) => (
  <section className="glass-panel p-4" aria-label="Recent round history">
    <h2 className="panel-title">Timeline</h2>
    <div className="mt-4 space-y-3">
      {history.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-black/20 p-4 text-sm text-white/55">Your recent rounds will appear here once cards hit the table.</p>
      ) : (
        history.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <span className={`size-3 rounded-full ${item.payout > item.bet ? 'bg-emerald-300' : item.payout === item.bet ? 'bg-amber-200' : 'bg-red-300'}`} />
            <div className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
              <p className="truncate text-sm font-semibold text-white">{item.label}</p>
              <p className="text-xs text-white/45">Bet {item.bet} · Paid {item.payout}</p>
            </div>
          </div>
        ))
      )}
    </div>
  </section>
);
