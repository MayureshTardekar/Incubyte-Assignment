import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HERO_ASSET } from '../../lib/banners';
import { Barcode } from '../ticket/Barcode';
import { PosterPicture } from '../ticket/PosterPicture';
import { Stamp } from '../ticket/Stamp';
import { TicketStub } from '../ticket/TicketStub';

const MARQUEE_ITEMS = [
  'Mumbai',
  'Goa',
  'Concerts',
  'Comedy Clubs',
  'Theatre',
  'Matchdays',
  'Conferences',
  'Atomic Seat Locks',
];

export function HeroSection() {
  return (
    <section className="border-b border-line bg-paper">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="lg:col-span-6">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
            Now showing · Mumbai &amp; Goa
          </p>
          <h1
            data-route-heading="true"
            tabIndex={-1}
            className="mt-3 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink focus:outline-none sm:text-5xl lg:text-[3.35rem]"
          >
            Your seat at the best nights in town.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Discover live gigs, stand-up sets, theatre premieres, and conferences across India.
            Claim whole seats atomically with locked INR receipts and printable boarding passes.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/login"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-surface transition hover:bg-accent-ink box-office-shadow"
            >
              Find your next night out
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex min-h-[48px] items-center rounded-lg border border-line-strong bg-surface px-5 py-3 text-sm font-medium text-ink transition hover:bg-surface-2"
            >
              See how it works
            </a>
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-5">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Inventory
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">Atomic seat lock</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Pricing
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">Locked INR receipt</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Flexibility
              </dt>
              <dd className="mt-1 text-sm font-semibold text-ink">Pre-start cancel</dd>
            </div>
          </dl>
        </div>

        <div className="relative lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface p-2 box-office-shadow-lg">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-surface-2">
              <PosterPicture
                asset={HERO_ASSET}
                alt="Packed open-air amphitheatre illuminated by warm stage spotlights at dusk"
                width={1600}
                height={900}
                eager
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/35 to-transparent px-4 pb-3 pt-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-surface">
                  Open-air season · Evening gate opens 6:30 pm IST
                </p>
              </div>
            </div>
          </div>

          <TicketStub
            serial="ENC · PASS SPECIMEN"
            rightLabel="ADMIT 02"
            className="mt-4 sm:mt-0 sm:ml-auto sm:w-80 lg:absolute lg:-bottom-6 lg:-left-6 lg:w-80 lg:-rotate-2"
          >
            <div className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base font-semibold leading-snug text-ink">
                    Sunset Acoustic Sessions
                  </p>
                  <p className="mt-0.5 text-xs text-muted">Baga Courtyard, Goa</p>
                </div>
                <Stamp label="Verified" variant="confirmed" />
              </div>
              <div className="ticket-perforation my-3" />
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    Snapshot Total
                  </p>
                  <p className="font-mono text-sm font-medium text-ink">₹1,998 INR</p>
                </div>
                <Barcode seed="specimen-encore-sunset-04" className="h-6 w-24" />
              </div>
            </div>
          </TicketStub>
        </div>
      </div>

      <div className="overflow-hidden border-t border-line bg-surface-2 py-2.5">
        <div className="flex w-max animate-marquee whitespace-nowrap font-mono text-xs uppercase tracking-[0.22em] text-ink-soft">
          <div className="flex items-center gap-6 pr-6">
            {MARQUEE_ITEMS.map((item) => (
              <span key={item} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span aria-hidden="true" className="text-accent-ink">
                  •
                </span>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-6 pr-6" aria-hidden="true">
            {MARQUEE_ITEMS.map((item) => (
              <span key={`dup-${item}`} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span className="text-accent-ink">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
