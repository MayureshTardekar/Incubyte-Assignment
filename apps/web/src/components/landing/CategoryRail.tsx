import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategoryAsset } from '../../lib/banners';
import { PosterPicture } from '../ticket/PosterPicture';

const CATEGORIES = [
  {
    slug: 'concert',
    title: 'Concerts',
    blurb: 'Arena tours, headline acts, and open-air stages.',
  },
  {
    slug: 'music',
    title: 'Live Music',
    blurb: 'Intimate jazz rooms, rooftop acoustics, and sessions.',
  },
  {
    slug: 'comedy',
    title: 'Comedy',
    blurb: 'Unfiltered club lineups and weekend specials.',
  },
  {
    slug: 'theatre',
    title: 'Theatre',
    blurb: 'Contemporary plays and velvet-curtain repertory nights.',
  },
  {
    slug: 'sports',
    title: 'Sports',
    blurb: 'Floodlit stadium clashes and derby fixtures.',
  },
  {
    slug: 'conference',
    title: 'Conferences',
    blurb: 'Engineering summits, design talks, and founder salons.',
  },
];

export function CategoryRail() {
  return (
    <section id="categories" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-ink">
            By category
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
            Six ways to spend your evening.
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted">
          Choose a genre to sign in directly to filtered live listings and open seat inventory.
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((category) => (
          <Link
            key={category.slug}
            to={`/login?next=${encodeURIComponent(`/events?category=${category.slug}`)}`}
            className="group overflow-hidden rounded-2xl border border-line-strong bg-surface transition hover:-translate-y-0.5 box-office-shadow"
          >
            <div className="aspect-[4/3] overflow-hidden bg-surface-2">
              <PosterPicture
                asset={getCategoryAsset(category.slug)}
                alt={`${category.title} event photography`}
                width={400}
                height={300}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-start justify-between gap-3 border-t border-line px-5 py-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">{category.title}</h3>
                <p className="mt-1 text-sm text-muted">{category.blurb}</p>
              </div>
              <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-accent-ink transition group-hover:bg-accent group-hover:text-surface">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
