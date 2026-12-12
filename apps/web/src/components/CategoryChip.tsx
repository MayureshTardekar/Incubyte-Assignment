import { cn } from '../lib/cn';

const styles: Record<string, string> = {
  concert: 'border-acid/30 bg-acid/10 text-acid',
  music: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  conference: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
  comedy: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  sports: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  theatre: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
};

const fallback = 'border-white/15 bg-white/5 text-white/70';

export function CategoryChip({ category, className }: { category: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em]',
        styles[category.toLowerCase()] ?? fallback,
        className,
      )}
    >
      {category}
    </span>
  );
}
