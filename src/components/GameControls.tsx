import { Lightbulb } from 'lucide-react';
import { GamePhase } from '../game/blackjack';

interface Props {
  phase: GamePhase;
  canDouble: boolean;
  canSurrender: boolean;
  insuranceOffer: boolean;
  onHit: () => void;
  onStand: () => void;
  onDouble: () => void;
  onHint: () => void;
  onSurrender: () => void;
  onTakeInsurance: () => void;
  onDeclineInsurance: () => void;
  className?: string;
}

export const GameControls = ({
  phase,
  canDouble,
  canSurrender,
  insuranceOffer,
  onHit,
  onStand,
  onDouble,
  onHint,
  onSurrender,
  onTakeInsurance,
  onDeclineInsurance,
  className = '',
}: Props) => {
  const active = phase === 'playerTurn';
  return (
    <section className={`glass-panel p-4 ${className}`} aria-label="Game actions">
      <h2 className="panel-title">Controls</h2>
      <div className="mt-4 grid gap-2">
        {insuranceOffer && (
          <div className="rounded-2xl border border-amber-200/25 bg-amber-200/10 p-3">
            <p className="text-sm font-semibold text-amber-100">Insurance available</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={onTakeInsurance} className="secondary-button px-3 py-2 text-sm">
                Take
              </button>
              <button type="button" onClick={onDeclineInsurance} className="secondary-button px-3 py-2 text-sm">
                Decline
              </button>
            </div>
          </div>
        )}
        <button type="button" disabled={!active} onClick={onHit} className="primary-button">
          Hit <span className="shortcut">H</span>
        </button>
        <button type="button" disabled={!active} onClick={onStand} className="secondary-button">
          Stand <span className="shortcut">S</span>
        </button>
        <button type="button" disabled={!active || !canDouble} onClick={onDouble} className="secondary-button">
          Double <span className="shortcut">D</span>
        </button>
        <button type="button" disabled={!active || !canSurrender} onClick={onSurrender} className="secondary-button">
          Surrender
        </button>
        <button type="button" disabled={!active} onClick={onHint} className="hint-button">
          <Lightbulb className="size-4" aria-hidden="true" />
          Strategy hint
        </button>
      </div>
    </section>
  );
};
