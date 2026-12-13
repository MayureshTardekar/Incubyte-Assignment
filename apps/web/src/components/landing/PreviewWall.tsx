import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { POSTER_ASSETS } from '../../lib/banners';
import { CategoryChip } from '../CategoryChip';
import { PosterPicture } from '../ticket/PosterPicture';

const SHOWCASE_EVENTS = [
  {
    code: 'NEON-2026',
    category: 'concert',
    title: 'Neon Horizon Live Arena',
    venue: 'Mahalaxmi Lawns, Mumbai',
    asset: POSTER_ASSETS.concert,
  },
  {
    code: 'SUNSET-04',
    category: 'music',
    title: 'Sunset Acoustic Sessions',
    venue: 'Baga Courtyard, Goa & Mumbai',
    asset: POSTER_ASSETS.sunset,
  },
  {
    code: 'FOUNDERS-01',
    category: 'conference',
    title: 'Founders Fireside',
    venue: 'NCPA Tata Theatre, Mumbai',
    asset: POSTER_ASSETS.founders,
  },
];

export function PreviewWall() {
  return (
    <section id="curated-picks" className="mx-auto w-full max-w-7xl px-4 pb-16 pt-4 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-ink">
            Editorial showcase
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
            Headlining the upcoming calendar.
          </h2>
        </div>
        <Link
          to="/login?next=/events"
          className="inline-flex min-h-[44px] items-center font-mono text-xs font-medium uppercase tracking-[0.16em] text-accent-ink underline-offset-4 hover:underline"
        >
          Members check live seats &rarr;
        </Link>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {SHOWCASE_EVENTS.map((item) => (
          <Link
            key={item.code}
            to="/login?next=/events"
            className="group flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface transition hover:-translate-y-0.5 box-office-shadow"
          >
            <div className="aspect-[4/3] overflow-hidden bg-surface-2">
              <PosterPicture
                asset={item.asset}
                alt={`${item.title} poster`}
                width={800}
                height={600}
                imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <CategoryChip category={item.category} />
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    {item.code}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-ink">{item.title}</h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-ink" />
                  <span>{item.venue}</span>
                </p>
              </div>
              <div className="ticket-perforation my-4" />
              <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent-ink">
                Sign in to see live seats
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
