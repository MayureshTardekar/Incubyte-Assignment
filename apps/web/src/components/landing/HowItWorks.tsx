import { CalendarCheck, Compass, Ticket } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon: Compass,
    title: 'Discover live events',
    detail:
      'Search across venues, dates, price ceilings in INR, and genres once you open the box office.',
  },
  {
    number: '02',
    icon: Ticket,
    title: 'Reserve seats safely',
    detail:
      'Pick exact whole ticket quantities capped cleanly by real remaining availability—never oversold.',
  },
  {
    number: '03',
    icon: CalendarCheck,
    title: 'Show or print your pass',
    detail:
      'Keep every booking receipt with barcode stub, export to calendar (.ics), or cancel before doors open.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-y border-line bg-surface-2/55 px-4 py-14 sm:px-8 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-ink">
            How tickets work
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
            From shortlist to box office pass in three steps.
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="flex flex-col justify-between rounded-2xl border border-line-strong bg-surface p-6 box-office-shadow"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
                      Step {step.number}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-2 text-ink">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.detail}</p>
                </div>
                <div className="ticket-perforation mt-6" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
