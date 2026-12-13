import { cn } from '../../lib/cn';

function buildBars(seed: string): Array<{ x: number; w: number }> {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 2;
  const barCount = 26;

  for (let i = 0; i < barCount; i++) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const bit = Math.abs(hash);
    const w = (bit % 3) + 1;
    const gap = ((bit >> 3) % 2) + 1.5;
    if (cursor + w > 118) break;
    bars.push({ x: cursor, w });
    cursor += w + gap;
  }

  return bars;
}

export function Barcode({
  seed,
  className,
}: {
  seed: string;
  className?: string;
}) {
  const bars = buildBars(seed);

  return (
    <svg
      viewBox="0 0 120 28"
      aria-hidden="true"
      focusable="false"
      className={cn('h-7 w-28 text-ink', className)}
      fill="currentColor"
    >
      {bars.map((bar, index) => (
        <rect key={index} x={bar.x} y={1} width={bar.w} height={26} rx={0.4} />
      ))}
    </svg>
  );
}
