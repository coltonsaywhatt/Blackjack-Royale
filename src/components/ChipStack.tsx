interface Props {
  amount: number;
}

export const ChipStack = ({ amount }: Props) => {
  const chips = Math.min(6, Math.ceil(amount / 50));
  return (
    <div className="relative h-14 w-28" aria-label={`${amount} chips in pot`}>
      {Array.from({ length: chips }).map((_, index) => (
        <span
          key={index}
          className="absolute left-1/2 size-12 -translate-x-1/2 rounded-full border-[6px] border-dashed border-amber-100 bg-gradient-to-br from-red-700 to-red-950 shadow-lg"
          style={{ bottom: `${index * 5}px` }}
        />
      ))}
    </div>
  );
};
