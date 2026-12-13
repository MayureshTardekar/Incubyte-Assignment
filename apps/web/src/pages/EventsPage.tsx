import { useEffect, useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarX2, RefreshCw, SearchX, Settings2, Sparkles, Ticket } from 'lucide-react';
import { fetchEvents } from '../lib/api';
import { HERO_BANNER } from '../lib/banners';
import { normalizeCategorySlug } from '../lib/routes';
import type { Event, EventFilters } from '../lib/types';
import { useAuth } from '../auth/context';
import { BookingDialog } from '../components/BookingDialog';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { FilterBar } from '../components/FilterBar';
import { EventGridSkeleton } from '../components/Skeletons';

function parseFilters(params: URLSearchParams): EventFilters {
  const filters: EventFilters = {};
  const q = params.get('q');
  const venue = params.get('venue');
  const category = normalizeCategorySlug(params.get('category'));
  const from = params.get('from');
  const to = params.get('to');
  const minPrice = params.get('minPrice');
  const maxPrice = params.get('maxPrice');

  if (q) filters.q = q;
  if (venue) filters.venue = venue;
  if (category) filters.category = category;
  if (from) filters.from = from;
  if (to) filters.to = to;

  if (minPrice !== null && minPrice !== '' && Number.isFinite(Number(minPrice))) {
    filters.minPrice = Number(minPrice);
  }
  if (maxPrice !== null && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
    filters.maxPrice = Number(maxPrice);
  }

  return filters;
}

function serializeFilters(filters: EventFilters): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.q) next.set('q', filters.q);
  if (filters.venue) next.set('venue', filters.venue);
  if (filters.category) next.set('category', filters.category);
  if (filters.from) next.set('from', filters.from);
  if (filters.to) next.set('to', filters.to);
  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    next.set('minPrice', String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    next.set('maxPrice', String(filters.maxPrice));
  }
  return next;
}

function toIsoBounds(filters: EventFilters): EventFilters {
  const next: EventFilters = { ...filters };

  if (next.q?.trim()) next.q = next.q.trim();
  else delete next.q;

  if (next.venue?.trim()) next.venue = next.venue.trim();
  else delete next.venue;

  if (next.category?.trim()) next.category = next.category.trim();
  else delete next.category;

  if (next.from) next.from = `${next.from}T00:00:00.000Z`;
  if (next.to) next.to = `${next.to}T23:59:59.999Z`;

  if (next.minPrice === undefined || Number.isNaN(next.minPrice)) delete next.minPrice;
  if (next.maxPrice === undefined || Number.isNaN(next.maxPrice)) delete next.maxPrice;

  return next;
}

export function EventsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [debouncedFilters, setDebouncedFilters] = useState<EventFilters>(filters);
  const [selected, setSelected] = useState<Event | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedFilters(filters), 250);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const queryFilters = useMemo(() => toIsoBounds(debouncedFilters), [debouncedFilters]);

  const hasActiveFilters = Boolean(
    filters.q ||
      filters.venue ||
      filters.category ||
      filters.from ||
      filters.to ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined,
  );

  const { data: events, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['events', queryFilters],
    queryFn: () => fetchEvents(queryFilters),
    placeholderData: keepPreviousData,
  });

  const stats = useMemo(() => {
    const list = events ?? [];
    const seats = list.reduce((total, event) => total + event.seatsAvailable, 0);
    const categories = new Set(list.map((event) => event.category)).size;
    return { count: list.length, seats, categories };
  }, [events]);

  function updateFilters(patch: Partial<EventFilters>) {
    setSearchParams(serializeFilters({ ...filters, ...patch }), { replace: true });
  }

  function resetFilters() {
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8">
        <img
          src={HERO_BANNER}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-acid/[0.06] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-amber/[0.05] blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/55">
            <Sparkles className="h-3 w-3 text-acid" />
            Now showing · Across India
          </p>

          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl xl:text-6xl">
                Find your next
                <br />
                <span className="text-acid">night out.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/50">
                Concerts, comedy, conferences, and the big game. Pick a seat, lock in the price, and
                make it a night to remember.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-4 lg:gap-8">
              {[
                { label: 'Upcoming', value: isPending ? '—' : stats.count },
                { label: 'Seats open', value: isPending ? '—' : stats.seats.toLocaleString('en-IN') },
                { label: 'Categories', value: isPending ? '—' : stats.categories },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-white">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {user?.role === 'ADMIN' && (
            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-acid/20 bg-acid/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm text-acid">
                <Settings2 className="h-4 w-4" />
                You are signed in as an administrator.
              </p>
              <Link
                to="/admin/events"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-acid/30 px-4 py-2 text-sm font-medium text-acid transition hover:bg-acid hover:text-ink"
              >
                Manage events
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <FilterBar
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          resultCount={events?.length}
        />

        <div className="mt-6 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-white">
            {filters.q ? `Results for “${filters.q}”` : hasActiveFilters ? 'Filtered events' : 'Upcoming events'}
          </h2>
          {isFetching && !isPending && (
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Updating
            </span>
          )}
        </div>

        <div className="mt-5">
          {isPending && <EventGridSkeleton />}

          {isError && (
            <div className="rounded-3xl border border-rose-400/20 bg-rose-400/[0.06] px-6 py-12 text-center">
              <CalendarX2 className="mx-auto h-8 w-8 text-rose-300" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                We could not load events
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
                {(error as Error)?.message ?? 'Check your connection and try again.'}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 rounded-full bg-white/10 px-5 py-2.5 text-sm text-white transition hover:bg-white/15"
              >
                Try again
              </button>
            </div>
          )}

          {!isPending && !isError && events && events.length === 0 && (
            <EmptyState
              icon={hasActiveFilters ? <SearchX className="h-6 w-6" /> : <Ticket className="h-6 w-6" />}
              title={hasActiveFilters ? 'No events match those filters' : 'No upcoming events yet'}
              description={
                hasActiveFilters
                  ? 'Try a different name, venue, category, or widen the date and price filters.'
                  : 'New shows are added all the time. Check back soon or ask an admin to create one.'
              }
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white"
                  >
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          )}

          {!isPending && !isError && events && events.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={setSelected} />
              ))}
            </div>
          )}
        </div>

        {events && events.length > 0 && (
          <p className="mt-8 text-center text-xs text-white/30">
            Showing {events.length} upcoming {events.length === 1 ? 'event' : 'events'} · prices in
            INR
          </p>
        )}
      </section>

      <BookingDialog event={selected} onClose={() => setSelected(null)} />
    </>
  );
}
