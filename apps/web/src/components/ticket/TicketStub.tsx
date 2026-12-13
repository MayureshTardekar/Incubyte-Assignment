import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function TicketStub({
  serial,
  rightLabel,
  children,
  className,
}: {
  serial: string;
  rightLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative rounded-xl border border-line-strong bg-surface text-ink box-office-shadow',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
        <span>{serial}</span>
        {rightLabel && <span>{rightLabel}</span>}
      </div>
      {children}
    </div>
  );
}
