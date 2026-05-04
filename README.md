# Blackjack Royale

Blackjack Royale is a polished browser blackjack game built with React, Vite, TypeScript, and Tailwind CSS. It uses localStorage only, so chip balance, stats, achievements, settings, and recent history survive refreshes without a backend.

## Features

- Standard player-vs-dealer blackjack rules
- Dealer hits until 17
- Automatic ace handling for one or multiple aces
- Hit, Stand, Double Down, and Start New Round actions
- Betting controls with chip denominations and max bet
- Correct payouts: 1:1 wins, 3:2 blackjack, push returns bet
- Local progress for chips, wins, losses, pushes, streak, settings, achievements, and history
- Animated card dealing, flip states, confetti for blackjack, and toast notifications
- Sound toggle with generated Web Audio effects
- Themes: Luxury, Classic, and Neon
- Strategy hint button using simple basic blackjack guidance
- Rules modal, reset progress option, keyboard shortcuts, and responsive layout

## Tech Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS
- Lucide React icons
- Web Audio API
- localStorage

## Run Locally

```bash
npm install
npm run dev
```

Build a production bundle:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Keyboard Shortcuts

- `H`: Hit
- `S`: Stand
- `D`: Double Down

## Project Structure

- `src/game/blackjack.ts`: deck generation, shuffle, hand scoring, outcome logic, and strategy hints
- `src/hooks/useBlackjackGame.ts`: game state machine and persistence
- `src/components/*`: reusable UI components
- `src/lib/storage.ts`: localStorage helpers
- `src/lib/sound.ts`: generated sound effects
