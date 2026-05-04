export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type GamePhase = 'landing' | 'betting' | 'playerTurn' | 'dealerTurn' | 'roundOver';
export type RoundOutcome = 'blackjack' | 'playerWin' | 'dealerWin' | 'push' | 'playerBust' | 'dealerBust' | 'surrender';
export type ThemeName = 'luxury' | 'classic' | 'neon';

export interface HandScore {
  total: number;
  soft: boolean;
  busted: boolean;
  blackjack: boolean;
}

export interface RoundHistoryItem {
  id: string;
  label: string;
  outcome: RoundOutcome;
  bet: number;
  payout: number;
  at: number;
  steps: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

const suits: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const suitSymbols: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const achievements: Achievement[] = [
  { id: 'first-blackjack', title: 'First Blackjack', description: 'Land a natural 21.' },
  { id: 'five-streak', title: '5-Win Streak', description: 'Win five rounds in a row.' },
  { id: 'big-spender', title: 'Big Spender', description: 'Place a bet of 250 chips or more.' },
  { id: 'comeback', title: 'Comeback Table', description: 'Recover to at least 1,000 chips.' },
  { id: 'sharp-shooter', title: 'Sharp Shooter', description: 'Win at least 60% of 20+ finished rounds.' },
  { id: 'daily-guest', title: 'Daily Guest', description: 'Claim a daily table bonus.' },
];

export const createDeck = (): Card[] =>
  suits.flatMap((suit) => ranks.map((rank) => ({ id: `${rank}-${suit}`, suit, rank })));

export const shuffleDeck = (cards: Card[]): Card[] => {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const freshShoe = (): Card[] => shuffleDeck(createDeck());

const rankValue = (rank: Rank): number => {
  if (rank === 'A') return 11;
  if (['K', 'Q', 'J'].includes(rank)) return 10;
  return Number(rank);
};

export const scoreHand = (hand: Card[]): HandScore => {
  let total = hand.reduce((sum, card) => sum + rankValue(card.rank), 0);
  let aces = hand.filter((card) => card.rank === 'A').length;

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return {
    total,
    soft: aces > 0,
    busted: total > 21,
    blackjack: hand.length === 2 && total === 21,
  };
};

export const isDealerDone = (hand: Card[]): boolean => scoreHand(hand).total >= 17;

export const resolveOutcome = (player: Card[], dealer: Card[]): RoundOutcome => {
  const playerScore = scoreHand(player);
  const dealerScore = scoreHand(dealer);

  if (playerScore.blackjack && !dealerScore.blackjack) return 'blackjack';
  if (playerScore.busted) return 'playerBust';
  if (dealerScore.busted) return 'dealerBust';
  if (playerScore.total > dealerScore.total) return 'playerWin';
  if (dealerScore.total > playerScore.total) return 'dealerWin';
  return 'push';
};

export const payoutFor = (outcome: RoundOutcome, bet: number): number => {
  if (outcome === 'blackjack') return bet + Math.floor(bet * 1.5);
  if (outcome === 'playerWin' || outcome === 'dealerBust') return bet * 2;
  if (outcome === 'push') return bet;
  if (outcome === 'surrender') return Math.floor(bet / 2);
  return 0;
};

export const outcomeLabel = (outcome: RoundOutcome): string => {
  const labels: Record<RoundOutcome, string> = {
    blackjack: 'Blackjack',
    playerWin: 'Player wins',
    dealerWin: 'Dealer wins',
    push: 'Push',
    playerBust: 'Bust',
    dealerBust: 'Dealer busts',
    surrender: 'Surrender',
  };
  return labels[outcome];
};

export const strategyHint = (player: Card[], dealerUpcard?: Card): string => {
  if (!dealerUpcard) return 'Wait for the dealer upcard before choosing a move.';
  const playerScore = scoreHand(player);
  const dealerValue = Math.min(rankValue(dealerUpcard.rank), 10);

  if (playerScore.blackjack) return 'Stand. A natural blackjack is already the best opening hand.';
  if (player.length === 2 && playerScore.total === 11) return 'Double down. Eleven is strong against any visible dealer card.';
  if (player.length === 2 && playerScore.total === 10 && dealerValue < 10) return 'Double down. Ten is favored against dealer 2 through 9.';
  if (playerScore.soft && playerScore.total <= 18) return dealerValue >= 9 ? 'Hit. Soft 18 or lower needs help against a strong upcard.' : 'Stand or double if allowed. The ace gives you flexibility.';
  if (playerScore.total >= 17) return 'Stand. Hard 17 or better is usually kept.';
  if (playerScore.total >= 13 && dealerValue <= 6) return 'Stand. Let the dealer try to break a weak upcard.';
  if (playerScore.total === 12 && dealerValue >= 4 && dealerValue <= 6) return 'Stand. Dealer 4 through 6 is vulnerable.';
  return 'Hit. Improve the hand before the dealer reveals.';
};
