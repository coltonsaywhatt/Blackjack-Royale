import { Palette } from 'lucide-react';
import { ThemeName } from '../game/blackjack';

interface Props {
  theme: ThemeName;
  onChange: (theme: ThemeName) => void;
}

const themes: ThemeName[] = ['luxury', 'classic', 'neon'];

export const ThemePicker = ({ theme, onChange }: Props) => (
  <label className="hidden items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 text-sm text-white/70 backdrop-blur focus-within:ring-2 focus-within:ring-amber-200/70 sm:flex">
    <Palette className="size-4" aria-hidden="true" />
    <span className="sr-only">Theme</span>
    <select
      value={theme}
      onChange={(event) => onChange(event.target.value as ThemeName)}
      className="bg-transparent capitalize text-white outline-none"
      aria-label="Select theme"
    >
      {themes.map((item) => (
        <option key={item} value={item} className="bg-zinc-950">
          {item}
        </option>
      ))}
    </select>
  </label>
);
