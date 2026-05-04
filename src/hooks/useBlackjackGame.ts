import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  GamePhase,
  RoundHistoryItem,
  RoundOutcome,
  ThemeName,
  achievements,
  freshShoe,
  isDealerDone,
  outcomeLabel,
  payoutFor,
  resolveOutcome,
  scoreHand,
  strategyHint,
} from '../game/blackjack';
import { playSound } from '../lib/sound';
import { loadJson, removeKeys, saveJson } from '../lib/storage';

export interface Stats {
  wins: number;
  losses: number;
  pushes: number;
  streak: number;
  bestStreak: number;
  rounds: number;
  blackjacks: number;
  totalWagered: number;
  biggestWin: number;
  biggestLoss: number;
}

export interface TableRules {
  insurance: boolean;
  surrender: boolean;
}

export interface GameSettings {
  sound: boolean;
  theme: ThemeName;
  rules: TableRules;
}

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

const STORAGE_KEYS = {
  chips: 'blackjack-royale:chips',
  stats: 'blackjack-royale:stats',
  achievements: 'blackjack-royale:achievements',
  history: 'blackjack-royale:history',
  settings: 'blackjack-royale:settings',
  dailyBonus: 'blackjack-royale:daily-bonus',
};

const defaultStats: Stats = {
  wins: 0,
  losses: 0,
  pushes: 0,
  streak: 0,
  bestStreak: 0,
  rounds: 0,
  blackjacks: 0,
  totalWagered: 0,
  biggestWin: 0,
  biggestLoss: 0,
};
const defaultSettings: GameSettings = {
  sound: true,
  theme: 'luxury',
  rules: { insurance: false, surrender: false },
};
const initialChips = 1000;
const dailyBonusAmount = 150;

const todayKey = () => new Date().toISOString().slice(0, 10);

const normalizeStats = (value: Partial<Stats>): Stats => {
  const merged = { ...defaultStats, ...value };
  const decidedRounds = merged.wins + merged.losses + merged.pushes;
  return {
    ...merged,
    bestStreak: Math.max(merged.bestStreak, merged.streak),
    rounds: Math.max(merged.rounds, decidedRounds),
  };
};

const normalizeSettings = (value: Partial<GameSettings>): GameSettings => ({
  ...defaultSettings,
  ...value,
  rules: { ...defaultSettings.rules, ...value.rules },
});

export const useBlackjackGame = () => {
  const [phase, setPhase] = useState<GamePhase>('landing');
  const [deck, setDeck] = useState<Card[]>(() => freshShoe());
  const [discardCount, setDiscardCount] = useState(0);
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [chips, setChips] = useState(() => loadJson(STORAGE_KEYS.chips, initialChips));
  const [bet, setBet] = useState(50);
  const [activeBet, setActiveBet] = useState(0);
  const [insuranceBet, setInsuranceBet] = useState(0);
  const [insuranceOffer, setInsuranceOffer] = useState(false);
  const [stats, setStats] = useState<Stats>(() => normalizeStats(loadJson(STORAGE_KEYS.stats, defaultStats)));
  const [history, setHistory] = useState<RoundHistoryItem[]>(() => loadJson(STORAGE_KEYS.history, []));
  const [unlocked, setUnlocked] = useState<string[]>(() => loadJson(STORAGE_KEYS.achievements, []));
  const [lastDailyBonus, setLastDailyBonus] = useState(() => loadJson(STORAGE_KEYS.dailyBonus, ''));
  const [settings, setSettings] = useState<GameSettings>(() => normalizeSettings(loadJson(STORAGE_KEYS.settings, defaultSettings)));
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [dealerMessage, setDealerMessage] = useState('Place a bet when you are ready.');
  const [recentAchievement, setRecentAchievement] = useState<string | null>(null);

  const playerScore = useMemo(() => scoreHand(playerHand), [playerHand]);
  const dealerScore = useMemo(() => scoreHand(dealerHand), [dealerHand]);
  const dealerUpcard = dealerHand[0];
  const hiddenDealerScore = phase === 'playerTurn' && dealerHand.length > 1;
  const canClaimDailyBonus = lastDailyBonus !== todayKey();

  useEffect(() => saveJson(STORAGE_KEYS.chips, chips), [chips]);
  useEffect(() => saveJson(STORAGE_KEYS.stats, stats), [stats]);
  useEffect(() => saveJson(STORAGE_KEYS.history, history), [history]);
  useEffect(() => saveJson(STORAGE_KEYS.achievements, unlocked), [unlocked]);
  useEffect(() => saveJson(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => saveJson(STORAGE_KEYS.dailyBonus, lastDailyBonus), [lastDailyBonus]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!showCelebration) return;
    const timeout = window.setTimeout(() => setShowCelebration(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [showCelebration]);

  useEffect(() => {
    if (!recentAchievement) return;
    const timeout = window.setTimeout(() => setRecentAchievement(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [recentAchievement]);

  const notify = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const drawCard = useCallback((source: Card[]): [Card, Card[], boolean] => {
    const reshuffled = source.length < 12;
    const shoe = reshuffled ? freshShoe() : [...source];
    const card = shoe[0];
    return [card, shoe.slice(1), reshuffled];
  }, []);

  const addAchievement = useCallback(
    (id: string) => {
      setUnlocked((current) => {
        if (current.includes(id)) return current;
        const achievement = achievements.find((item) => item.id === id);
        if (achievement) {
          setRecentAchievement(id);
          notify(`Achievement unlocked: ${achievement.title}`, 'success');
        }
        return [...current, id];
      });
    },
    [notify],
  );

  const finishRound = useCallback(
    (finalPlayer: Card[], finalDealer: Card[], finalBet: number, steps = actionLog, forcedOutcome?: RoundOutcome, extraPayout = 0) => {
      const finalOutcome = forcedOutcome ?? resolveOutcome(finalPlayer, finalDealer);
      const payout = payoutFor(finalOutcome, finalBet) + extraPayout;
      const won = ['blackjack', 'playerWin', 'dealerBust'].includes(finalOutcome);
      const lost = ['dealerWin', 'playerBust', 'surrender'].includes(finalOutcome);
      const profit = payout - finalBet;

      setOutcome(finalOutcome);
      setInsuranceOffer(false);
      setInsuranceBet(0);
      setDiscardCount((current) => current + finalPlayer.length + finalDealer.length);
      setChips((current) => current + payout);
      setStats((current) => {
        const nextStreak = won ? current.streak + 1 : 0;
        return {
          ...current,
          wins: current.wins + (won ? 1 : 0),
          losses: current.losses + (lost ? 1 : 0),
          pushes: current.pushes + (finalOutcome === 'push' ? 1 : 0),
          streak: nextStreak,
          bestStreak: Math.max(current.bestStreak, nextStreak),
          rounds: current.rounds + 1,
          blackjacks: current.blackjacks + (finalOutcome === 'blackjack' ? 1 : 0),
          totalWagered: current.totalWagered + finalBet,
          biggestWin: Math.max(current.biggestWin, Math.max(profit, 0)),
          biggestLoss: Math.max(current.biggestLoss, Math.max(-profit, 0)),
        };
      });
      setHistory((current) =>
        [
          {
            id: crypto.randomUUID(),
            label: outcomeLabel(finalOutcome),
            outcome: finalOutcome,
            bet: finalBet,
            payout,
            steps,
            at: Date.now(),
          },
          ...current,
        ].slice(0, 8),
      );

      if (finalOutcome === 'blackjack') {
        addAchievement('first-blackjack');
        setShowCelebration(true);
      }
      if (profit >= 300) setShowCelebration(true);
      if (won) playSound('win', settings.sound);
      if (lost) playSound('lose', settings.sound);
      setDealerMessage(
        finalOutcome === 'blackjack'
          ? 'Natural blackjack. That pays three to two.'
          : finalOutcome === 'surrender'
            ? 'Half the bet returns. New shoe, new chance.'
            : finalOutcome === 'push'
              ? 'Push. Your wager comes back.'
              : won
                ? 'Clean win. Stack the payout.'
                : 'Dealer takes this hand.',
      );
      setPhase('roundOver');
    },
    [actionLog, addAchievement, settings.sound],
  );

  useEffect(() => {
    if (stats.streak >= 5) addAchievement('five-streak');
    const decidedRounds = Math.max(stats.rounds, stats.wins + stats.losses + stats.pushes);
    if (decidedRounds >= 20 && stats.wins / decidedRounds >= 0.6) addAchievement('sharp-shooter');
  }, [addAchievement, stats.losses, stats.pushes, stats.rounds, stats.streak, stats.wins]);

  useEffect(() => {
    if (chips >= 1000 && stats.losses > 0) addAchievement('comeback');
  }, [addAchievement, chips, stats.losses]);

  const startGame = () => {
    setPhase('betting');
    setDealerMessage('Place a bet to join the table.');
    notify('Place your bet to join the table.', 'info');
  };

  const adjustBet = (amount: number) => {
    if (phase !== 'betting' && phase !== 'roundOver') return;
    const nextBet = Math.min(Math.max(10, bet + amount), chips);
    setBet(nextBet);
    playSound('chip', settings.sound);
  };

  const setExactBet = (amount: number) => {
    if (phase !== 'betting' && phase !== 'roundOver') return;
    setBet(Math.min(Math.max(10, amount), chips));
    playSound('chip', settings.sound);
  };

  const claimDailyBonus = () => {
    if (!canClaimDailyBonus) {
      notify('Daily bonus already claimed today.', 'info');
      return;
    }
    setChips((current) => current + dailyBonusAmount);
    setLastDailyBonus(todayKey());
    addAchievement('daily-guest');
    playSound('chip', settings.sound);
    notify(`Daily bonus added: ${dailyBonusAmount} chips`, 'success');
  };

  const startRound = () => {
    if (phase !== 'betting' && phase !== 'roundOver') return;
    if (chips <= 0) {
      notify('Reset progress or claim a daily bonus to refill chips.', 'error');
      return;
    }
    const finalBet = Math.min(bet, chips);
    if (finalBet < 10) {
      notify('Minimum bet is 10 chips.', 'error');
      return;
    }

    let nextDeck = deck;
    const dealt: Card[] = [];
    let reshuffled = false;
    for (let i = 0; i < 4; i += 1) {
      const [card, rest, didReshuffle] = drawCard(nextDeck);
      dealt.push(card);
      nextDeck = rest;
      reshuffled = reshuffled || didReshuffle;
    }

    const nextPlayer = [dealt[0], dealt[2]];
    const nextDealer = [dealt[1], dealt[3]];
    const steps = [`Bet ${finalBet}`, 'Cards dealt', `Dealer shows ${nextDealer[0].rank}`];
    setActionLog(steps);
    setPlayerHand(nextPlayer);
    setDealerHand(nextDealer);
    setDeck(nextDeck);
    if (reshuffled) setDiscardCount(0);
    setChips((current) => current - finalBet);
    setActiveBet(finalBet);
    setInsuranceBet(0);
    setOutcome(null);
    setPhase('playerTurn');
    setDealerMessage('Cards are live. Choose your move.');
    playSound('deal', settings.sound);
    if (finalBet >= 250) addAchievement('big-spender');

    const playerBlackjack = scoreHand(nextPlayer).blackjack;
    const dealerBlackjack = scoreHand(nextDealer).blackjack;
    const shouldOfferInsurance = settings.rules.insurance && nextDealer[0].rank === 'A' && !playerBlackjack;
    if (shouldOfferInsurance) {
      setInsuranceOffer(true);
      setDealerMessage('Dealer shows an ace. Insurance is available.');
      return;
    }
    if (playerBlackjack || dealerBlackjack) {
      setPhase('dealerTurn');
      window.setTimeout(() => finishRound(nextPlayer, nextDealer, finalBet, steps), 650);
    }
  };

  const takeInsurance = () => {
    if (!insuranceOffer || phase !== 'playerTurn') return;
    const insuranceCost = Math.floor(activeBet / 2);
    if (chips < insuranceCost) {
      notify('Not enough chips for insurance.', 'error');
      return;
    }
    const nextSteps = [...actionLog, `Insurance ${insuranceCost}`];
    setActionLog(nextSteps);
    setChips((current) => current - insuranceCost);
    setInsuranceBet(insuranceCost);
    setInsuranceOffer(false);
    playSound('chip', settings.sound);

    if (scoreHand(dealerHand).blackjack) {
      setPhase('dealerTurn');
      window.setTimeout(() => finishRound(playerHand, dealerHand, activeBet, nextSteps, undefined, insuranceCost * 3), 650);
      return;
    }
    setDealerMessage('No dealer blackjack. Insurance falls, hand continues.');
    notify('No dealer blackjack. Insurance bet lost.', 'info');
  };

  const declineInsurance = () => {
    if (!insuranceOffer || phase !== 'playerTurn') return;
    const nextSteps = [...actionLog, 'Insurance declined'];
    setActionLog(nextSteps);
    setInsuranceOffer(false);
    if (scoreHand(dealerHand).blackjack) {
      setPhase('dealerTurn');
      window.setTimeout(() => finishRound(playerHand, dealerHand, activeBet, nextSteps), 650);
      return;
    }
    setDealerMessage('Insurance declined. Play the hand.');
  };

  const hit = useCallback(() => {
    if (phase !== 'playerTurn') return;
    if (insuranceOffer) {
      notify('Choose insurance or decline it before taking a card.', 'error');
      return;
    }
    const [card, rest] = drawCard(deck);
    const nextHand = [...playerHand, card];
    const nextSteps = [...actionLog, `Hit ${card.rank}`];
    setDeck(rest);
    setPlayerHand(nextHand);
    setActionLog(nextSteps);
    setDealerMessage(scoreHand(nextHand).busted ? 'Player busts.' : 'Card delivered. Make the next call.');
    playSound('deal', settings.sound);
    if (scoreHand(nextHand).busted) {
      finishRound(nextHand, dealerHand, activeBet, nextSteps);
    }
  }, [activeBet, actionLog, dealerHand, deck, drawCard, finishRound, insuranceOffer, notify, phase, playerHand, settings.sound]);

  const stand = useCallback(() => {
    if (phase !== 'playerTurn') return;
    if (insuranceOffer) {
      notify('Resolve insurance before standing.', 'error');
      return;
    }
    setPhase('dealerTurn');
    let nextDeck = deck;
    let nextDealer = [...dealerHand];
    const nextSteps = [...actionLog, 'Player stands', `Dealer reveals ${nextDealer[1].rank}`];

    while (!isDealerDone(nextDealer)) {
      const [card, rest] = drawCard(nextDeck);
      nextDealer = [...nextDealer, card];
      nextDeck = rest;
      nextSteps.push(`Dealer hits ${card.rank}`);
    }
    nextSteps.push('Dealer stands');

    setDeck(nextDeck);
    setDealerHand(nextDealer);
    setActionLog(nextSteps);
    setDealerMessage(scoreHand(nextDealer).busted ? 'Dealer breaks. Player wins.' : 'Dealer stands on 17 or higher.');
    playSound('deal', settings.sound);
    window.setTimeout(() => finishRound(playerHand, nextDealer, activeBet, nextSteps), 650);
  }, [activeBet, actionLog, dealerHand, deck, drawCard, finishRound, insuranceOffer, notify, phase, playerHand, settings.sound]);

  const doubleDown = useCallback(() => {
    if (phase !== 'playerTurn' || playerHand.length !== 2) return;
    if (insuranceOffer) {
      notify('Resolve insurance before doubling.', 'error');
      return;
    }
    if (chips < activeBet) {
      notify('Not enough chips to double down.', 'error');
      return;
    }
    const doubledBet = activeBet * 2;
    const [card, rest] = drawCard(deck);
    const nextPlayer = [...playerHand, card];
    const nextSteps = [...actionLog, `Double to ${doubledBet}`, `Draw ${card.rank}`];
    setChips((current) => current - activeBet);
    setActiveBet(doubledBet);
    setPlayerHand(nextPlayer);
    setDeck(rest);
    setActionLog(nextSteps);
    setDealerMessage('Double down locked. One card only.');
    playSound('deal', settings.sound);

    if (scoreHand(nextPlayer).busted) {
      finishRound(nextPlayer, dealerHand, doubledBet, nextSteps);
      return;
    }

    setPhase('dealerTurn');
    let nextDeck = rest;
    let nextDealer = [...dealerHand];
    nextSteps.push(`Dealer reveals ${nextDealer[1].rank}`);
    while (!isDealerDone(nextDealer)) {
      const [dealerCard, dealerRest] = drawCard(nextDeck);
      nextDealer = [...nextDealer, dealerCard];
      nextDeck = dealerRest;
      nextSteps.push(`Dealer hits ${dealerCard.rank}`);
    }
    nextSteps.push('Dealer stands');
    setDeck(nextDeck);
    setDealerHand(nextDealer);
    setActionLog(nextSteps);
    window.setTimeout(() => finishRound(nextPlayer, nextDealer, doubledBet, nextSteps), 700);
  }, [activeBet, actionLog, chips, dealerHand, deck, drawCard, finishRound, insuranceOffer, notify, phase, playerHand, settings.sound]);

  const surrender = () => {
    if (!settings.rules.surrender || phase !== 'playerTurn' || playerHand.length !== 2 || insuranceOffer) {
      notify('Surrender is only available as the first decision.', 'error');
      return;
    }
    const nextSteps = [...actionLog, 'Player surrenders'];
    setActionLog(nextSteps);
    setDealerMessage('Surrender accepted. Half your wager comes back.');
    finishRound(playerHand, dealerHand, activeBet, nextSteps, 'surrender');
  };

  const nextRound = () => {
    setPlayerHand([]);
    setDealerHand([]);
    setActiveBet(0);
    setInsuranceBet(0);
    setInsuranceOffer(false);
    setOutcome(null);
    setActionLog([]);
    setDealerMessage('Place your next bet.');
    setPhase('betting');
    setBet((current) => Math.min(current, Math.max(chips, 10)));
  };

  const resetProgress = () => {
    removeKeys(Object.values(STORAGE_KEYS));
    setChips(initialChips);
    setStats(defaultStats);
    setHistory([]);
    setUnlocked([]);
    setLastDailyBonus('');
    setSettings(defaultSettings);
    setBet(50);
    setActiveBet(0);
    setInsuranceBet(0);
    setInsuranceOffer(false);
    setDiscardCount(0);
    setActionLog([]);
    setDealerMessage('Progress reset. Fresh stack loaded.');
    setPlayerHand([]);
    setDealerHand([]);
    setOutcome(null);
    setPhase('betting');
    notify('Progress reset. Fresh stack loaded.', 'info');
  };

  const getHint = () => notify(strategyHint(playerHand, dealerUpcard), 'info');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key.toLowerCase() === 'h') hit();
      if (event.key.toLowerCase() === 's') stand();
      if (event.key.toLowerCase() === 'd') doubleDown();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doubleDown, hit, stand]);

  return {
    activeBet,
    achievements,
    actionLog,
    adjustBet,
    bet,
    canClaimDailyBonus,
    chips,
    claimDailyBonus,
    dailyBonusAmount,
    dealerHand,
    dealerMessage,
    dealerScore,
    deckCount: deck.length,
    declineInsurance,
    discardCount,
    doubleDown,
    getHint,
    hiddenDealerScore,
    history,
    hit,
    insuranceBet,
    insuranceOffer,
    outcome,
    phase,
    playerHand,
    playerScore,
    recentAchievement,
    resetProgress,
    setExactBet,
    setSettings,
    settings,
    showCelebration,
    stand,
    startGame,
    startRound,
    stats,
    surrender,
    takeInsurance,
    toast,
    unlocked,
    nextRound,
  };
};
