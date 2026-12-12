import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Wordmark({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="Encore home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-acid text-ink shadow-[0_0_30px_rgba(212,255,63,0.35)] transition-transform group-hover:-rotate-6">
        <Sparkles className="h-4.5 w-4.5" strokeWidth={2.5} />
      </span>
      <span className="font-display text-lg font-semibold tracking-[0.16em] text-white">
        ENCORE
      </span>
    </Link>
  );
}
