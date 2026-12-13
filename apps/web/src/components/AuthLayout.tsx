import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AUTH_ASSET } from '../lib/banners';
import { SkipLink } from './RouteMeta';
import { Wordmark } from './Wordmark';
import { PosterPicture } from './ticket/PosterPicture';
import { Stamp } from './ticket/Stamp';
import { TicketStub } from './ticket/TicketStub';

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SkipLink />
      <div className="grid min-h-screen lg:grid-cols-12">
        <div className="flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-8 lg:col-span-6">
          <header className="flex items-center justify-between gap-4">
            <Wordmark to="/" />
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-muted transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to box office
            </Link>
          </header>

          <div className="my-5 overflow-hidden rounded-2xl border border-line-strong bg-surface p-1.5 box-office-shadow lg:hidden">
            <div className="relative h-40 overflow-hidden rounded-xl bg-surface-2">
              <PosterPicture
                asset={AUTH_ASSET}
                alt="Encore travertine box office lobby with ruby velvet curtains"
                width={600}
                height={800}
                eager
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent px-4 pb-2.5 pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-surface">
                  Encore Box Office · Mumbai &amp; Goa
                </p>
              </div>
            </div>
          </div>

          <main id="main-content" tabIndex={-1} className="mx-auto my-4 w-full max-w-md focus:outline-none lg:my-8">
            <div className="rounded-2xl border border-line-strong bg-surface p-6 sm:p-8 box-office-shadow">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
                {eyebrow}
              </p>
              <h1
                data-route-heading="true"
                tabIndex={-1}
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none"
              >
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

              <div className="mt-6">{children}</div>
              <div className="mt-6 border-t border-line pt-5">{footer}</div>
            </div>
          </main>

          <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span className="font-mono uppercase tracking-[0.16em]">Encore Box Office</span>
            <span>Locked INR receipts · Atomic seat locks</span>
          </footer>
        </div>

        <aside
          aria-label="Encore foyer showcase"
          className="relative hidden lg:col-span-6 lg:block lg:p-4"
        >
          <div className="sticky top-4 h-[calc(100dvh-2rem)] overflow-hidden rounded-3xl border border-line-strong bg-surface p-2 box-office-shadow-lg">
            <div className="relative h-full w-full overflow-hidden rounded-2xl bg-surface-2">
              <PosterPicture
                asset={AUTH_ASSET}
                alt="Warm stone theatre archways and crimson velvet entrance curtains"
                width={1200}
                height={1600}
                eager
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />

              <div className="absolute inset-x-6 bottom-6 space-y-4">
                <TicketStub serial="ENC · PASS LEDGER" rightLabel="IST · INR" className="max-w-sm">
                  <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="font-display text-base font-semibold text-ink">
                        One account for every curtain call
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Direct seat inventory, no middleman markups.
                      </p>
                    </div>
                    <Stamp label="Open" variant="confirmed" />
                  </div>
                </TicketStub>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
