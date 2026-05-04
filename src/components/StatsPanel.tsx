import type { Achievement } from '../game/blackjack';
import type { Stats } from '../hooks/useBlackjackGame';

interface Props {
  chips: number;
  stats: Stats;
  achievements: Achievement[];
  unlocked: string[];
  recentAchievement: string | null;
}

export const StatsPanel = ({ chips, stats, achievements, unlocked, recentAchievement }: Props) => {
  const decidedRounds = Math.max(stats.rounds, stats.wins + stats.losses + stats.pushes);
  const winRate = decidedRounds ? Math.round((stats.wins / decidedRounds) * 100) : 0;
  const averageBet = stats.rounds ? Math.round(stats.totalWagered / stats.rounds) : 0;

  return (
    <section className="glass-panel p-4" aria-label="Player statistics">
      <h2 className="panel-title">Player</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Chips" value={chips} strong />
        <Stat label="Streak" value={stats.streak} />
        <Stat label="Best" value={stats.bestStreak} />
        <Stat label="Win %" value={`${winRate}%`} />
        <Stat label="Wins" value={stats.wins} />
        <Stat label="Losses" value={stats.losses} />
        <Stat label="Pushes" value={stats.pushes} />
        <Stat label="Badges" value={`${unlocked.length}/${achievements.length}`} />
        <Stat label="Avg bet" value={averageBet} />
        <Stat label="Top win" value={stats.biggestWin} />
      </div>
      <div className="mt-4 space-y-2">
        {achievements.map((item) => {
          const earned = unlocked.includes(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-xl border px-3 py-2 transition ${
                earned ? 'border-amber-200/35 bg-amber-200/10' : 'border-white/10 bg-white/[0.03]'
              } ${recentAchievement === item.id ? 'animate-achievement shadow-glow' : ''}`}
            >
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="text-xs text-white/50">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const Stat = ({ label, value, strong = false }: { label: string; value: number | string; strong?: boolean }) => (
  <div className="rounded-xl border border-white/10 bg-black/25 p-3">
    <p className="text-xs uppercase tracking-[0.18em] text-white/45">{label}</p>
    <p className={`mt-1 text-2xl font-semibold ${strong ? 'text-amber-100' : 'text-white'}`}>{value}</p>
  </div>
);
