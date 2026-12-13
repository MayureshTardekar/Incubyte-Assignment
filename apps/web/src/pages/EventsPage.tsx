import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowUpRight, CalendarX2, Clock3, MapPin, Ticket } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/context';
import { BookingDialog } from '../components/BookingDialog';
import { CategoryChip } from '../components/CategoryChip';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { FilterBar } from '../components/FilterBar';
import { RouteMeta } from '../components/RouteMeta';
import { EventGridSkeleton } from '../components/Skeletons';
import { PosterPicture } from '../components/ticket/PosterPicture';
import { Stamp } from '../components/ticket/Stamp';
import { fetchEvents } from '../lib/api';
import { formatDateTime, formatPrice, isBookable, pluralize } from '../lib/format';
import { normalizeCategorySlug } from '../lib/routes';
import type { Event, EventFilters } from '../lib/types';

function useDebounced<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function EventsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<EventFilters>(() => {
    const initialCategory = normalizeCategorySlug(searchParams.get('category'));
    return initialCategory ? { category: initialCategory } : {};
  });
  const [selected, setSelected] = useState<Event | null>(null);

  const debouncedFilters = useDebounced(filters, 200);

  const queryParams: EventFilters = {
    ...debouncedFilters,
    from: debouncedFilters.from ? new Date(debouncedFilters.from).toISOString() : undefined,
    to: debouncedFilters.to
      ? new Date(`${debouncedFilters.to}T23:59:59.999Z`).toISOString()
      : undefined,
  };

  const { data: events = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['events', queryParams],
    queryFn: () => fetchEvents(queryParams),
    placeholderData: keepPreviousData,
  });

  function updateFilters(patch: Partial<EventFilters>) {
    setFilters((current) => {
      const next = { ...current, ...patch };
      if (!next.q) delete next.q;
      if (!next.venue) delete next.venue;
      if (!next.category) delete next.category;
      if (!next.from) delete next.from;
      if (!next.to) delete next.to;
      return next;
    });

    if (patch.category !== undefined) {
      setSearchParams(
        (current) => {
          const nextParams = new URLSearchParams(current);
          if (patch.category) {
            nextParams.set('category', patch.category);
          } else {
            nextParams.delete('category');
          }
          return nextParams;
        },
        { replace: true },
      );
    }
  }

  function resetFilters() {
    setFilters({});
    setSearchParams({}, { replace: true });
  }

  const totalSeats = events.reduce((sum, item) => sum + item.seatsAvailable, 0);
  const firstName = user?.name.split(' ')[0] ?? 'there';
  const isFiltered = Boolean(
    filters.q ||
      filters.venue ||
      filters.category ||
      filters.from ||
      filters.to ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined,
  );

  const featuredEvent = !isFiltered ? events.find((item) => isBookable(item)) : undefined;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
      <RouteMeta title="Discover events · Encore" />

      <section className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface p-6 sm:p-8 box-office-shadow">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
              Box office open, {firstName} · Across India
            </p>
            <h1
              data-route-heading="true"
              tabIndex={-1}
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none sm:text-4xl"
            >
              Find your next night out.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              Pick an upcoming concert, comedy set, matchday fixture, or summit below. Seat
              inventories update live and every reservation locks its INR receipt.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:col-span-5">
            <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Shows
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink">
                {isLoading ? '—' : events.length}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Open seats
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink">
                {isLoading ? '—' : totalSeats}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Bookable
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-accent-ink">
                {isLoading ? '—' : events.filter((event) => isBookable(event)).length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {!isLoading && featuredEvent && (
        <section
          aria-label="Featured headliner"
          className="mt-6 overflow-hidden rounded-2xl border border-line-strong bg-surface box-office-shadow-lg"
        >
          <div className="grid lg:grid-cols-12">
            <div className="relative aspect-[16/9] bg-surface-2 lg:col-span-7 lg:aspect-auto lg:min-h-[17rem]">
              <PosterPicture
                event={featuredEvent}
                alt={`${featuredEvent.name} featured stage`}
                width={1200}
                height={675}
                eager
              />
            </div>
            <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CategoryChip category={featuredEvent.category} />
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                      Featured · {featuredEvent.eventCode}
                    </h2>
                  </div>
                  <Stamp label="On sale" variant="confirmed" />
                </div>

                <p className="mt-4 font-display text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                  {featuredEvent.name}
                </p>

                <div className="mt-3 space-y-1.5 text-sm text-ink-soft">
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 shrink-0 text-accent-ink" />
                    <span>{formatDateTime(featuredEvent.startsAt)}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-accent-ink" />
                    <span>{featuredEvent.venue}</span>
                  </p>
                </div>
              </div>

              <div className="ticket-perforation my-5" />

              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                    {featuredEvent.seatsAvailable}{' '}
                    {pluralize(featuredEvent.seatsAvailable, 'seat')} open
                  </p>
                  <p className="font-display text-2xl font-semibold text-ink">
                    {formatPrice(featuredEvent.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(featuredEvent)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-surface transition hover:bg-accent-ink"
                >
                  Book featured pass
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mt-6">
        <FilterBar
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          resultCount={events.length}
        />
      </div>

      <section className="mt-8" aria-label="Event listings">
        <div className="mb-5 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {isFiltered ? 'Filtered events' : 'Upcoming events'}
          </h2>
          {!isLoading && (
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
              {events.length} {pluralize(events.length, 'listing')}
            </p>
          )}
        </div>

        {isLoading && <EventGridSkeleton />}

        {isError && (
          <EmptyState
            icon={<CalendarX2 className="h-6 w-6" />}
            title="Could not load events"
            description="The event feed ran into a temporary hiccup. Try refreshing in a moment."
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="min-h-[44px] rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink"
              >
                Retry
              </button>
            }
          />
        )}

        {!isLoading && !isError && events.length === 0 && (
          <EmptyState
            icon={<Ticket className="h-6 w-6" />}
            title={isFiltered ? 'No events match those filters' : 'No upcoming events yet'}
            description={
              isFiltered
                ? 'Try clearing a category, venue, date, or price filter.'
                : 'Check back soon or ask an admin to publish a new event.'
            }
            action={
              isFiltered && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] rounded-lg border border-line-strong bg-paper px-5 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
                >
                  Clear filters
                </button>
              )
            }
          />
        )}

        {!isLoading && !isError && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      <BookingDialog event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
