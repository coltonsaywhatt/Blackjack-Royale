import { Lightbulb } from 'lucide-react';
import { GamePhase } from '../game/blackjack';

interface Props {
  phase: GamePhase;
  canDouble: boolean;
  onHit: () => void;
  onStand: () => void;
  onDouble: () => void;
  onHint: () => void;
}

export const GameControls = ({ phase, canDouble, onHit, onStand, onDouble, onHint }: Props) => {
  const active = phase === 'playerTurn';
  return (
    <section className="glass-panel p-4" aria-label="Game actions">
      <h2 className="panel-title">Controls</h2>
      <div className="mt-4 grid gap-2">
        <button type="button" disabled={!active} onClick={onHit} className="primary-button">
          Hit <span className="shortcut">H</span>
        </button>
        <button type="button" disabled={!active} onClick={onStand} className="secondary-button">
          Stand <span className="shortcut">S</span>
        </button>
        <button type="button" disabled={!active || !canDouble} onClick={onDouble} className="secondary-button">
          Double <span className="shortcut">D</span>
        </button>
        <button type="button" disabled={!active} onClick={onHint} className="hint-button">
          <Lightbulb className="size-4" aria-hidden="true" />
          Strategy hint
        </button>
      </div>
    </section>
  );
};
