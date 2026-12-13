import { cn } from '../lib/cn';

const styles: Record<string, string> = {
  concert: 'border-accent-ink/30 bg-accent/12 text-accent-ink',
  music: 'border-ink/25 bg-surface-2 text-ink',
  conference: 'border-ink/25 bg-gold/35 text-ink',
  comedy: 'border-ink/25 bg-gold/50 text-ink',
  sports: 'border-success/35 bg-success/12 text-success',
  theatre: 'border-danger/35 bg-danger/10 text-danger',
};

const fallback = 'border-line-strong bg-surface-2 text-ink-soft';

export function CategoryChip({ category, className }: { category: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em]',
        styles[category.toLowerCase()] ?? fallback,
        className,
      )}
    >
      {category}
    </span>
  );
}
