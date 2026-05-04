type SoundKind = 'deal' | 'chip' | 'win' | 'lose';

let audioContext: AudioContext | null = null;

const getContext = () => {
  audioContext ??= new AudioContext();
  return audioContext;
};

export const playSound = (kind: SoundKind, enabled: boolean): void => {
  if (!enabled) return;
  const ctx = getContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;

  const settings: Record<SoundKind, { frequency: number; type: OscillatorType; duration: number }> = {
    deal: { frequency: 360, type: 'triangle', duration: 0.08 },
    chip: { frequency: 620, type: 'sine', duration: 0.06 },
    win: { frequency: 860, type: 'sine', duration: 0.16 },
    lose: { frequency: 140, type: 'sawtooth', duration: 0.12 },
  };
  const { frequency, type, duration } = settings[kind];

  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.5, now + duration);
  oscillator.type = type;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
};
