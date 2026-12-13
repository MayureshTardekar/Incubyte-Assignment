import { Lock, ReceiptText, RotateCcw } from 'lucide-react';

const GUARANTEES = [
  {
    icon: Lock,
    title: 'No overselling on the last seat',
    body: 'Concurrent seat claims execute inside conditional PostgreSQL transactions so two checkouts never double-book.',
  },
  {
    icon: ReceiptText,
    title: 'Immutable booking snapshot',
    body: 'Your unit price, total in INR, timestamp, and booking status stay pinned on your pass even if event prices change later.',
  },
  {
    icon: RotateCcw,
    title: 'Clean pre-start cancellation',
    body: 'Eligible upcoming passes can be cancelled once by the booking owner before start time, returning seats to inventory.',
  },
];

export function TrustStrip() {
  return (
    <section aria-label="Booking guarantees" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      <div className="grid gap-4 rounded-2xl border border-line-strong bg-surface p-6 box-office-shadow md:grid-cols-3 md:divide-x md:divide-line">
        {GUARANTEES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className={idx > 0 ? 'md:pl-6' : ''}>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-accent-ink">
                <Icon className="h-4 w-4" />
                <span>Guarantee 0{idx + 1}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
