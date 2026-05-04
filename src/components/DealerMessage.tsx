import { MessageCircle } from 'lucide-react';

interface Props {
  message: string;
  className?: string;
}

export const DealerMessage = ({ message, className = '' }: Props) => (
  <div className={`flex min-w-0 items-start gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-2 text-sm text-white/70 shadow-lg backdrop-blur ${className}`}>
    <MessageCircle className="size-4 shrink-0 text-amber-100" aria-hidden="true" />
    <span className="leading-5">{message}</span>
  </div>
);
