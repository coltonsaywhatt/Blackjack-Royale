import { HelpCircle, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import logoUrl from './assets/blackjack-royale-logo.png';
import { BankruptModal } from './components/BankruptModal';
import { BettingPanel } from './components/BettingPanel';
import { ChipStack } from './components/ChipStack';
import { Confetti } from './components/Confetti';
import { DealerMessage } from './components/DealerMessage';
import { DealShoe } from './components/DealShoe';
import { GameControls } from './components/GameControls';
import { Hand } from './components/Hand';
import { HistoryTimeline } from './components/HistoryTimeline';
import { ResultBanner } from './components/ResultBanner';
import { RoundResultModal } from './components/RoundResultModal';
import { RulesModal } from './components/RulesModal';
import { StatsPanel } from './components/StatsPanel';
import { Toast } from './components/Toast';
import { ThemePicker } from './components/ThemePicker';
import { ThemeName } from './game/blackjack';
import { useBlackjackGame } from './hooks/useBlackjackGame';

const themeClasses: Record<ThemeName, string> = {
  luxury: 'from-[#030303] via-[#17110a] to-[#050403] text-amber-50',
  classic: 'from-[#05140e] via-[#0a3828] to-[#03100b] text-emerald-50',
  neon: 'from-[#10051e] via-[#2a0f4f] to-[#07030d] text-fuchsia-50',
};

const themeVars: Record<ThemeName, CSSProperties & Record<string, string>> = {
  luxury: {
    '--table-bg': 'radial-gradient(circle at center, rgba(54,38,15,.88), rgba(6,5,4,.98) 72%)',
    '--table-border': 'rgba(251,191,36,.38)',
    '--table-ring': 'rgba(251,191,36,.3)',
    '--felt-line': 'rgba(251,191,36,.05)',
    '--ambient-one': 'rgba(251,191,36,.2)',
    '--ambient-two': 'rgba(180,83,9,.12)',
  },
  classic: {
    '--table-bg': 'radial-gradient(circle at center, rgba(16,119,80,.9), rgba(3,50,34,.98))',
    '--table-border': 'rgba(110,231,183,.28)',
    '--table-ring': 'rgba(110,231,183,.2)',
    '--felt-line': 'rgba(209,250,229,.045)',
    '--ambient-one': 'rgba(110,231,183,.16)',
    '--ambient-two': 'rgba(22,163,74,.14)',
  },
  neon: {
    '--table-bg': 'radial-gradient(circle at center, rgba(112,26,117,.88), rgba(32,8,58,.98) 72%)',
    '--table-border': 'rgba(240,171,252,.34)',
    '--table-ring': 'rgba(217,70,239,.28)',
    '--felt-line': 'rgba(250,232,255,.055)',
    '--ambient-one': 'rgba(217,70,239,.18)',
    '--ambient-two': 'rgba(168,85,247,.16)',
  },
};

export const App = () => {
  const game = useBlackjackGame();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [dismissedResultId, setDismissedResultId] = useState<string | null>(null);
  const [resultModalReady, setResultModalReady] = useState(false);
  const isTableVisible = game.phase !== 'landing';
  const latestResult = game.history[0];
  const latestResultId = latestResult?.id;
  const resultModalOpen = resultModalReady && game.phase === 'roundOver' && Boolean(game.outcome) && latestResult?.id !== dismissedResultId;
  const bankruptModalOpen = game.phase === 'roundOver' && game.chips <= 0 && latestResult?.id === dismissedResultId;

  useEffect(() => {
    setResultModalReady(false);
    if (game.phase !== 'roundOver' || !latestResultId) return undefined;
    const timeout = window.setTimeout(() => setResultModalReady(true), 1500);
    return () => window.clearTimeout(timeout);
  }, [game.phase, latestResultId]);

  const restartAtTable = () => {
    setDismissedResultId(null);
    game.resetProgress();
  };

  return (
    <main
      className={`theme-${game.settings.theme} min-h-screen overflow-hidden bg-gradient-to-br ${themeClasses[game.settings.theme]}`}
      style={themeVars[game.settings.theme]}
    >
      <div className="pointer-events-none fixed inset-0 opacity-70">
        <div className="ambient-glow absolute inset-0" />
        <div className="absolute inset-0 table-felt" />
      </div>

      {game.showCelebration && <Confetti />}
      <Toast toast={game.toast} />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-3 py-3">
          <button
            type="button"
            onClick={() => (game.phase === 'landing' ? game.startGame() : undefined)}
            className="group flex items-center gap-3 rounded-full focus-ring"
            aria-label="Blackjack Royale home"
          >
            <span className="grid size-12 place-items-center rounded-full border border-amber-300/40 bg-black/40 shadow-glow backdrop-blur sm:size-14">
              <img src={logoUrl} alt="" className="size-11 object-contain sm:size-12" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold tracking-wide sm:text-2xl">Blackjack Royale</span>
              <span className="hidden text-xs uppercase tracking-[0.28em] text-amber-200/70 sm:block">Private table</span>
            </span>
          </button>

          <nav className="flex items-center gap-2" aria-label="Game utilities">
            <ThemePicker
              theme={game.settings.theme}
              onChange={(theme) => game.setSettings((current) => ({ ...current, theme }))}
            />
            <button
              type="button"
              onClick={() => game.setSettings((current) => ({ ...current, sound: !current.sound }))}
              className="icon-button"
              aria-label={game.settings.sound ? 'Mute sound' : 'Enable sound'}
            >
              {game.settings.sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </button>
            <button type="button" onClick={() => setRulesOpen(true)} className="icon-button" aria-label="Open rules">
              <HelpCircle className="size-5" />
            </button>
            <button type="button" onClick={game.resetProgress} className="icon-button" aria-label="Reset progress">
              <RotateCcw className="size-5" />
            </button>
          </nav>
        </header>

        {!isTableVisible ? (
          <section className="grid flex-1 items-center gap-8 pb-10 pt-8 lg:grid-cols-[1.03fr_.97fr]">
            <div className="max-w-3xl">
              <h1 className="font-display text-5xl font-semibold leading-[0.95] text-balance sm:text-7xl lg:text-8xl">
                Blackjack Royale
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72 sm:text-xl">
                A cinematic table with sharp rules, clean betting, saved progress, strategy hints, achievements, and card
                interactions that feel built for a portfolio review.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={game.startGame} className="primary-button text-base">
                  Enter the table
                </button>
                <button type="button" onClick={() => setRulesOpen(true)} className="secondary-button text-base">
                  View rules
                </button>
              </div>
            </div>

            <div className="relative min-h-[430px] rounded-[2rem] border border-white/10 bg-black/20 p-5 shadow-2xl backdrop-blur-xl">
              <div className="table-frame absolute inset-4 rounded-[1.5rem] border" />
              <div className="table-surface relative flex h-full flex-col justify-between rounded-[1.5rem] p-6 shadow-table">
                <Hand label="Dealer" cards={[]} scoreLabel="Hidden" hiddenSecondCard compact />
                <div className="mx-auto mb-4 mt-10 grid size-24 place-items-center rounded-full border border-amber-200/30 bg-black/30 shadow-glow sm:size-28">
                  <span className="font-display text-4xl text-amber-100">21</span>
                </div>
                <Hand label="Player" cards={[]} scoreLabel="Ready" compact />
              </div>
            </div>
          </section>
        ) : (
          <section className="grid flex-1 gap-4 pb-6 lg:grid-cols-[280px_1fr_300px]">
            <aside className="order-2 space-y-4 lg:order-1">
              <StatsPanel
                stats={game.stats}
                chips={game.chips}
                achievements={game.achievements}
                unlocked={game.unlocked}
                recentAchievement={game.recentAchievement}
              />
              <HistoryTimeline history={game.history} />
            </aside>

            <div className="order-1 flex min-h-[540px] flex-col rounded-[2rem] border border-white/10 bg-black/20 p-3 shadow-2xl backdrop-blur-xl lg:order-2 lg:h-[calc(100vh-7.5rem)] lg:min-h-[560px] lg:max-h-[760px]">
              <div className="table-surface relative flex flex-1 flex-col justify-between overflow-hidden rounded-[1.5rem] border p-4 shadow-table sm:p-5">
                <div className="pointer-events-none absolute inset-0 table-pattern opacity-40" />
                <div className="relative z-20 mb-3 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <ResultBanner outcome={game.outcome} activeBet={game.activeBet} phase={game.phase} className="shrink-0 self-start" />
                    <DealerMessage message={game.dealerMessage} className="max-w-[25rem]" />
                  </div>
                  <DealShoe deckCount={game.deckCount} discardCount={game.discardCount} />
                </div>
                <Hand
                  label="Dealer"
                  cards={game.dealerHand}
                  scoreLabel={game.hiddenDealerScore ? 'Hidden' : String(game.dealerScore.total)}
                  hiddenSecondCard={game.hiddenDealerScore}
                />
                <div className="relative mx-auto my-1 flex flex-col items-center gap-2 sm:my-2">
                  <div className="rounded-full border border-amber-200/20 bg-black/30 px-4 py-2 text-center text-sm text-amber-50/80 backdrop-blur">
                    Pot <span className="font-semibold text-amber-100">{game.activeBet}</span>
                    {game.insuranceBet > 0 && <span className="ml-2 text-white/45">Insurance {game.insuranceBet}</span>}
                  </div>
                  <ChipStack amount={game.activeBet} />
                </div>
                <Hand label="Player" cards={game.playerHand} scoreLabel={String(game.playerScore.total)} />
              </div>
            </div>

            <aside className="order-3 space-y-4">
              <BettingPanel
                phase={game.phase}
                bet={game.bet}
                chips={game.chips}
                canClaimDailyBonus={game.canClaimDailyBonus}
                dailyBonusAmount={game.dailyBonusAmount}
                rules={game.settings.rules}
                adjustBet={game.adjustBet}
                claimDailyBonus={game.claimDailyBonus}
                setRules={(rules) => game.setSettings((current) => ({ ...current, rules }))}
                setExactBet={game.setExactBet}
                startRound={game.startRound}
                nextRound={game.nextRound}
              />
              <GameControls
                phase={game.phase}
                canDouble={game.playerHand.length === 2 && game.chips >= game.activeBet}
                canSurrender={game.settings.rules.surrender && game.playerHand.length === 2 && !game.insuranceOffer}
                insuranceOffer={game.insuranceOffer}
                className="sticky bottom-3 z-30 lg:static"
                onHit={game.hit}
                onStand={game.stand}
                onDouble={game.doubleDown}
                onHint={game.getHint}
                onSurrender={game.surrender}
                onTakeInsurance={game.takeInsurance}
                onDeclineInsurance={game.declineInsurance}
              />
            </aside>
          </section>
        )}
      </div>

      <RoundResultModal
        open={resultModalOpen}
        outcome={game.outcome}
        historyItem={latestResult}
        onClose={() => setDismissedResultId(latestResult?.id ?? null)}
        onNextRound={() => {
          if (game.chips <= 0) {
            setDismissedResultId(latestResult?.id ?? null);
            return;
          }
          setDismissedResultId(null);
          game.nextRound();
        }}
      />
      <BankruptModal open={bankruptModalOpen} onRestart={restartAtTable} />
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </main>
  );
};
