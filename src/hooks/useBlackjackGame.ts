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
import { loadJson, removeKeys, saveJson } from '../lib/storage';
import { playSound } from '../lib/sound';

interface Stats {
  wins: number;
  losses: number;
  pushes: number;
  streak: number;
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
};

const defaultStats: Stats = { wins: 0, losses: 0, pushes: 0, streak: 0 };
const initialChips = 1000;

export const useBlackjackGame = () => {
  const [phase, setPhase] = useState<GamePhase>('landing');
  const [deck, setDeck] = useState<Card[]>(() => freshShoe());
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [chips, setChips] = useState(() => loadJson(STORAGE_KEYS.chips, initialChips));
  const [bet, setBet] = useState(50);
  const [activeBet, setActiveBet] = useState(0);
  const [stats, setStats] = useState<Stats>(() => loadJson(STORAGE_KEYS.stats, defaultStats));
  const [history, setHistory] = useState<RoundHistoryItem[]>(() => loadJson(STORAGE_KEYS.history, []));
  const [unlocked, setUnlocked] = useState<string[]>(() => loadJson(STORAGE_KEYS.achievements, []));
  const [settings, setSettings] = useState(() =>
    loadJson(STORAGE_KEYS.settings, { sound: true, theme: 'luxury' as ThemeName }),
  );
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const playerScore = useMemo(() => scoreHand(playerHand), [playerHand]);
  const dealerScore = useMemo(() => scoreHand(dealerHand), [dealerHand]);
  const dealerUpcard = dealerHand[0];
  const hiddenDealerScore = phase === 'playerTurn' && dealerHand.length > 1;

  useEffect(() => saveJson(STORAGE_KEYS.chips, chips), [chips]);
  useEffect(() => saveJson(STORAGE_KEYS.stats, stats), [stats]);
  useEffect(() => saveJson(STORAGE_KEYS.history, history), [history]);
  useEffect(() => saveJson(STORAGE_KEYS.achievements, unlocked), [unlocked]);
  useEffect(() => saveJson(STORAGE_KEYS.settings, settings), [settings]);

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

  const notify = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const drawCard = useCallback((source: Card[]): [Card, Card[]] => {
    const shoe = source.length < 12 ? freshShoe() : [...source];
    const card = shoe[0];
    return [card, shoe.slice(1)];
  }, []);

  const addAchievement = useCallback(
    (id: string) => {
      if (unlocked.includes(id)) return;
      setUnlocked((current) => [...current, id]);
      const achievement = achievements.find((item) => item.id === id);
      if (achievement) notify(`Achievement unlocked: ${achievement.title}`, 'success');
    },
    [notify, unlocked],
  );

  const finishRound = useCallback(
    (finalPlayer: Card[], finalDealer: Card[], finalBet: number) => {
      const finalOutcome = resolveOutcome(finalPlayer, finalDealer);
      const payout = payoutFor(finalOutcome, finalBet);
      const won = ['blackjack', 'playerWin', 'dealerBust'].includes(finalOutcome);
      const lost = ['dealerWin', 'playerBust'].includes(finalOutcome);

      setOutcome(finalOutcome);
      setChips((current) => current + payout);
      setStats((current) => ({
        wins: current.wins + (won ? 1 : 0),
        losses: current.losses + (lost ? 1 : 0),
        pushes: current.pushes + (finalOutcome === 'push' ? 1 : 0),
        streak: won ? current.streak + 1 : 0,
      }));
      setHistory((current) =>
        [
          {
            id: crypto.randomUUID(),
            label: outcomeLabel(finalOutcome),
            outcome: finalOutcome,
            bet: finalBet,
            payout,
            at: Date.now(),
          },
          ...current,
        ].slice(0, 8),
      );

      if (finalOutcome === 'blackjack') {
        addAchievement('first-blackjack');
        setShowCelebration(true);
      }
      if (won) playSound('win', settings.sound);
      if (lost) playSound('lose', settings.sound);
      notify(`${outcomeLabel(finalOutcome)} · ${payout > 0 ? `Paid ${payout}` : 'No payout'}`, won ? 'success' : lost ? 'error' : 'info');
      setPhase('roundOver');
    },
    [addAchievement, notify, settings.sound],
  );

  useEffect(() => {
    if (stats.streak >= 5) addAchievement('five-streak');
  }, [addAchievement, stats.streak]);

  useEffect(() => {
    if (chips >= 1000 && stats.losses > 0) addAchievement('comeback');
  }, [addAchievement, chips, stats.losses]);

  const startGame = () => {
    setPhase('betting');
    notify('Place your bet to join the table.', 'info');
  };

  const adjustBet = (amount: number) => {
    if (phase !== 'betting') return;
    const nextBet = Math.min(Math.max(10, bet + amount), chips);
    setBet(nextBet);
    playSound('chip', settings.sound);
  };

  const setExactBet = (amount: number) => {
    if (phase !== 'betting') return;
    setBet(Math.min(Math.max(10, amount), chips));
    playSound('chip', settings.sound);
  };

  const startRound = () => {
    if (phase !== 'betting' && phase !== 'roundOver') return;
    if (chips <= 0) {
      notify('Reset progress to refill chips.', 'error');
      return;
    }
    const finalBet = Math.min(bet, chips);
    if (finalBet < 10) {
      notify('Minimum bet is 10 chips.', 'error');
      return;
    }

    let nextDeck = deck;
    const dealt: Card[] = [];
    for (let i = 0; i < 4; i += 1) {
      const [card, rest] = drawCard(nextDeck);
      dealt.push(card);
      nextDeck = rest;
    }

    const nextPlayer = [dealt[0], dealt[2]];
    const nextDealer = [dealt[1], dealt[3]];
    setPlayerHand(nextPlayer);
    setDealerHand(nextDealer);
    setDeck(nextDeck);
    setChips((current) => current - finalBet);
    setActiveBet(finalBet);
    setOutcome(null);
    setPhase('playerTurn');
    playSound('deal', settings.sound);
    if (finalBet >= 250) addAchievement('big-spender');

    const playerBlackjack = scoreHand(nextPlayer).blackjack;
    const dealerBlackjack = scoreHand(nextDealer).blackjack;
    if (playerBlackjack || dealerBlackjack) {
      setPhase('dealerTurn');
      window.setTimeout(() => finishRound(nextPlayer, nextDealer, finalBet), 650);
    }
  };

  const hit = useCallback(() => {
    if (phase !== 'playerTurn') return;
    const [card, rest] = drawCard(deck);
    const nextHand = [...playerHand, card];
    setDeck(rest);
    setPlayerHand(nextHand);
    playSound('deal', settings.sound);
    if (scoreHand(nextHand).busted) {
      finishRound(nextHand, dealerHand, activeBet);
    }
  }, [activeBet, dealerHand, deck, drawCard, finishRound, phase, playerHand, settings.sound]);

  const stand = useCallback(() => {
    if (phase !== 'playerTurn') return;
    setPhase('dealerTurn');
    let nextDeck = deck;
    let nextDealer = [...dealerHand];

    while (!isDealerDone(nextDealer)) {
      const [card, rest] = drawCard(nextDeck);
      nextDealer = [...nextDealer, card];
      nextDeck = rest;
    }

    setDeck(nextDeck);
    setDealerHand(nextDealer);
    playSound('deal', settings.sound);
    window.setTimeout(() => finishRound(playerHand, nextDealer, activeBet), 650);
  }, [activeBet, dealerHand, deck, drawCard, finishRound, phase, playerHand, settings.sound]);

  const doubleDown = useCallback(() => {
    if (phase !== 'playerTurn' || playerHand.length !== 2) return;
    if (chips < activeBet) {
      notify('Not enough chips to double down.', 'error');
      return;
    }
    const doubledBet = activeBet * 2;
    const [card, rest] = drawCard(deck);
    const nextPlayer = [...playerHand, card];
    setChips((current) => current - activeBet);
    setActiveBet(doubledBet);
    setPlayerHand(nextPlayer);
    setDeck(rest);
    playSound('deal', settings.sound);

    if (scoreHand(nextPlayer).busted) {
      finishRound(nextPlayer, dealerHand, doubledBet);
      return;
    }

    setPhase('dealerTurn');
    let nextDeck = rest;
    let nextDealer = [...dealerHand];
    while (!isDealerDone(nextDealer)) {
      const [dealerCard, dealerRest] = drawCard(nextDeck);
      nextDealer = [...nextDealer, dealerCard];
      nextDeck = dealerRest;
    }
    setDeck(nextDeck);
    setDealerHand(nextDealer);
    window.setTimeout(() => finishRound(nextPlayer, nextDealer, doubledBet), 700);
  }, [activeBet, chips, dealerHand, deck, drawCard, finishRound, notify, phase, playerHand, settings.sound]);

  const nextRound = () => {
    setPlayerHand([]);
    setDealerHand([]);
    setActiveBet(0);
    setOutcome(null);
    setPhase('betting');
    setBet((current) => Math.min(current, Math.max(chips, 10)));
  };

  const resetProgress = () => {
    removeKeys(Object.values(STORAGE_KEYS));
    setChips(initialChips);
    setStats(defaultStats);
    setHistory([]);
    setUnlocked([]);
    setSettings({ sound: true, theme: 'luxury' });
    setBet(50);
    setActiveBet(0);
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
    adjustBet,
    bet,
    chips,
    dealerHand,
    dealerScore,
    doubleDown,
    getHint,
    hiddenDealerScore,
    history,
    hit,
    outcome,
    phase,
    playerHand,
    playerScore,
    resetProgress,
    setExactBet,
    setSettings,
    settings,
    showCelebration,
    stand,
    startGame,
    startRound,
    stats,
    toast,
    unlocked,
    nextRound,
  };
};
