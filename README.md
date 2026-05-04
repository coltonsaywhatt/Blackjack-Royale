# Blackjack Royale

Blackjack Royale is a premium browser blackjack experience built as a front-end portfolio showcase. The goal was to make a familiar casino game feel polished, responsive, and production-minded: clean rules, persistent progress, tactile betting, cinematic card movement, and a dark luxury interface that feels ready to present.

## Screenshots

### Luxury Landing Experience

![Blackjack Royale landing screen](public/screenshots/landing.png)

### Luxury Table With Branded Card Backs

![Blackjack Royale active table gameplay](public/screenshots/table.png)

## Project Highlights

- Full player-vs-dealer blackjack with correct ace handling, Fisher-Yates shuffling, dealer hit rules, busts, pushes, blackjack detection, and payout math
- Betting flow with chip denominations, drag-and-drop chip betting, daily bonus chips, local chip balance, and invalid-action prevention
- Advanced optional table rules for insurance and surrender
- Premium table presentation with a generated luxury logo, favicon assets, SEO metadata, glass panels, felt texture, shoe/discard piles, theme-specific effects, confetti, and card animations
- Three visual themes: Luxury, Classic, and Neon
- Persistent localStorage stats for chips, wins, losses, pushes, streaks, best streak, average bet, top win, achievements, settings, and recent round history
- Dealer table messages, toast notifications, replay-style round history, achievement reveal animations, strategy hints, generated Web Audio effects, and keyboard shortcuts
- Accessible controls with semantic buttons, clear disabled states, focus styling, responsive layout, and mobile-friendly sticky controls

## Why I Built It This Way

This project is designed to show more than a static interface. The app has a real state machine, reusable UI components, persistent client-side data, and rule logic that is separated from presentation code so it is easy to test, explain, and extend.

The visual direction is intentionally modern casino instead of novelty casino: black and gold luxury styling, subtle glow, realistic cards, soft motion, and dense but readable gameplay panels. The result is a small product-style game that demonstrates front-end engineering, interaction design, and UI polish in one focused build.

## Tech Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS
- Lucide React icons
- Web Audio API
- localStorage

## Core Gameplay

- Hit, Stand, Double Down, Start New Round
- Dealer hits until 17
- Aces automatically count as 1 or 11
- Blackjack pays 3:2
- Normal wins pay 1:1
- Pushes return the bet
- Losses forfeit the bet
- Double Down doubles the wager, draws one card, then stands automatically
- Optional Insurance and Surrender can be toggled from the table rules panel

## Portfolio Details

- `src/game/blackjack.ts` contains the deck generator, Fisher-Yates shuffle, scoring, payout, outcome, and strategy-hint logic
- `src/hooks/useBlackjackGame.ts` owns the game state machine, localStorage persistence, achievements, round replay steps, and rule actions
- `src/components/*` contains reusable interface pieces such as cards, hands, betting controls, stats, result banners, history, confetti, rules modal, and table props
- `src/lib/sound.ts` uses generated Web Audio tones so the app has sound without external files
- `public/*` includes favicon, app manifest, and social preview assets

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

## Local-Only Data

Blackjack Royale does not use a backend. Progress is stored in `localStorage`, including chip balance, stats, achievements, history, rules, sound, and theme settings. The reset option clears local progress and returns the table to a fresh state.
