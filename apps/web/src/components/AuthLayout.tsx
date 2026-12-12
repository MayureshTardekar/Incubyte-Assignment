import type { ReactNode } from 'react';
import { CalendarCheck, ShieldCheck, Ticket } from 'lucide-react';
import { HERO_BANNER } from '../lib/banners';
import { Wordmark } from './Wordmark';

const highlights = [
  {
    icon: Ticket,
    title: 'Seats you can trust',
    body: 'Atomic inventory means the last seat goes to exactly one person.',
  },
  {
    icon: CalendarCheck,
    title: 'Plans change, we get it',
    body: 'Cancel before the show and your seats return to the pool instantly.',
  },
  {
    icon: ShieldCheck,
    title: 'Fair from the start',
    body: 'Prices are locked at booking time, so your total never moves.',
  },
];

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-white/8 p-10 lg:flex lg:flex-col lg:justify-between">
        <img
          src={HERO_BANNER}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/70"
        />
        <div
          aria-hidden="true"
          className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-acid/[0.07] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-amber/[0.06] blur-3xl"
        />

        <Wordmark to="/login" />

        <div className="relative max-w-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-acid">
            {eyebrow}
          </p>
          <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white xl:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/50">{subtitle}</p>

          <ul className="mt-12 space-y-5">
            {highlights.map(({ icon: Icon, title: itemTitle, body }) => (
              <li key={itemTitle} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-acid/20 bg-acid/[0.07] text-acid">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{itemTitle}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/40">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[10px] uppercase tracking-[0.25em] text-white/25">
          Encore · Find your next night out
        </p>
      </aside>

      <main className="relative flex min-h-screen flex-col items-center justify-center px-5 py-12 sm:px-10">
        <div className="mb-8 lg:hidden">
          <Wordmark to="/login" />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
