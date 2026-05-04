interface Props {
  deckCount: number;
  discardCount: number;
  className?: string;
}

export const DealShoe = ({ deckCount, discardCount, className = '' }: Props) => (
  <div className={`pointer-events-none hidden shrink-0 items-center gap-2 md:flex ${className}`} aria-hidden="true">
    <div className="rounded-2xl border border-white/10 bg-black/35 px-3 py-2 shadow-xl backdrop-blur">
      <div className="relative h-11 w-16">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className="absolute h-10 w-7 rounded-md border border-amber-200/30 bg-[#17070b] shadow-lg"
            style={{ left: `${index * 6}px`, top: `${index}px`, transform: `rotate(${-8 + index * 3}deg)` }}
          />
        ))}
      </div>
      <p className="mt-1 text-center text-[10px] uppercase tracking-[0.16em] text-white/45">Shoe {deckCount}</p>
    </div>
    <div className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 shadow-xl backdrop-blur">
      <div className="relative h-11 w-12">
        {Array.from({ length: Math.min(5, Math.ceil(discardCount / 8)) }).map((_, index) => (
          <span
            key={index}
            className="absolute h-10 w-7 rounded-md border border-white/20 bg-white/10"
            style={{ left: `${index * 3}px`, top: `${index * 2}px`, transform: `rotate(${7 - index * 3}deg)` }}
          />
        ))}
      </div>
      <p className="mt-1 text-center text-[10px] uppercase tracking-[0.16em] text-white/45">Discard {discardCount}</p>
    </div>
  </div>
);
