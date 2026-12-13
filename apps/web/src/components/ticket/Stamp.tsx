import { cn } from '../../lib/cn';

type StampVariant = 'confirmed' | 'cancelled' | 'accent' | 'ink';

const variantStyles: Record<StampVariant, string> = {
  confirmed: 'border-success text-success bg-success/10',
  cancelled: 'border-danger text-danger bg-danger/10',
  accent: 'border-accent-ink text-accent-ink bg-accent/10',
  ink: 'border-ink/45 text-ink bg-surface-2',
};

export function Stamp({
  label,
  variant = 'ink',
  animate = false,
  className,
}: {
  label: string;
  variant?: StampVariant;
  animate?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border-2 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] -rotate-3 select-none',
        variantStyles[variant],
        animate && 'animate-stamp',
        className,
      )}
    >
      {label}
    </span>
  );
}
