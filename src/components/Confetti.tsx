export const Confetti = () => (
  <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
    {Array.from({ length: 36 }).map((_, index) => (
      <span
        key={index}
        className="absolute top-[-20px] h-3 w-1.5 animate-sparkle rounded-full bg-amber-200"
        style={{
          left: `${(index * 37) % 100}%`,
          animationDelay: `${(index % 9) * 120}ms`,
          transform: `translateY(${80 + (index % 5) * 14}vh) rotate(${index * 17}deg)`,
        }}
      />
    ))}
  </div>
);
