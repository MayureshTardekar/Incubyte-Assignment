import { Link } from 'react-router-dom';
import { cn } from '../lib/cn';

export function Wordmark({
  to = '/',
  className,
}: {
  to?: string;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn('group inline-flex items-center gap-2.5', className)}
      aria-label="Encore home"
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-lg border border-ink bg-accent text-surface box-office-shadow transition-transform group-hover:-rotate-3">
        <span
          aria-hidden="true"
          className="font-display text-lg font-bold leading-none tracking-tight"
        >
          E
        </span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-semibold tracking-[0.06em] text-ink">
          ENCORE
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
          Box Office
        </span>
      </span>
    </Link>
  );
}
