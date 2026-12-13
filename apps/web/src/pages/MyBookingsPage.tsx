import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarX2, MapPin, RefreshCw, Ticket, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, cancelBooking, fetchMyBookings } from '../lib/api';
import { fallbackBannerOnError, getEventBanner } from '../lib/banners';
import { cn } from '../lib/cn';
import {
  dayLabel,
  formatDateTime,
  formatPrice,
  formatTime,
  monthLabel,
  weekdayLabel,
} from '../lib/format';
import type { Booking } from '../lib/types';
import { CategoryChip } from '../components/CategoryChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';

type Tab = 'all' | 'confirmed' | 'cancelled';

export function MyBookingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('all');
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const { data: bookings, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['bookings'],
    queryFn: fetchMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: async () => {
      toast.success('Booking cancelled. Your seats are back on sale.');
      setToCancel(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ]);
    },
    onError: (cancelError) => toast.error(apiErrorMessage(cancelError)),
  });

  const stats = useMemo(() => {
    const list = bookings ?? [];
    const confirmed = list.filter((booking) => booking.status === 'confirmed');
    const tickets = confirmed.reduce((total, booking) => total + booking.tickets, 0);
    const spend = confirmed.reduce((total, booking) => total + booking.totalPrice, 0);
    const upcoming = confirmed.filter(
      (booking) => booking.event.seatsAvailable >= 0 && new Date(booking.event.startsAt) > new Date(),
    ).length;
    return { confirmed: confirmed.length, tickets, spend, upcoming };
  }, [bookings]);

  const visible = useMemo(() => {
    if (!bookings) return [];
    if (tab === 'all') return bookings;
    return bookings.filter((booking) => booking.status === tab);
  }, [bookings, tab]);

  return (
    <>
      <section className="border-b border-white/8 bg-gradient-to-b from-white/[0.03] to-transparent">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">Your tickets</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            My bookings
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/50">
            Every seat you have reserved, in one place. Cancel before the start time and the seats
            go straight back on sale.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Upcoming', value: isPending ? '—' : stats.upcoming.toString() },
              { label: 'Confirmed', value: isPending ? '—' : stats.confirmed.toString() },
              { label: 'Tickets', value: isPending ? '—' : stats.tickets.toString() },
              { label: 'Total spent', value: isPending ? '—' : formatPrice(stats.spend) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
                <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-xl font-semibold text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter bookings by status"
            className="inline-flex rounded-full border border-white/10 bg-panel/60 p-1"
          >
            {(['all', 'confirmed', 'cancelled'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  'min-h-[40px] rounded-full px-4 py-2 text-xs font-medium capitalize transition',
                  tab === value ? 'bg-white text-ink' : 'text-white/50 hover:text-white',
                )}
              >
                {value}
              </button>
            ))}
          </div>

          {isFetching && !isPending && (
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Updating
            </span>
          )}
        </div>

        <div className="mt-5 space-y-4">
          {isPending && (
            <div className="space-y-4" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-3xl border border-white/8 bg-panel/60"
                />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-3xl border border-rose-400/20 bg-rose-400/[0.06] px-6 py-12 text-center">
              <CalendarX2 className="mx-auto h-8 w-8 text-rose-300" />
              <h2 className="mt-4 font-display text-xl font-semibold text-white">
                We could not load your bookings
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
                {(error as Error)?.message ?? 'Please try again.'}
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

          {!isPending && !isError && visible.length === 0 && (
            <EmptyState
              icon={<Ticket className="h-6 w-6" />}
              title={tab === 'all' ? 'No bookings yet' : `No ${tab} bookings`}
              description={
                tab === 'all'
                  ? 'Find something worth leaving the house for and your tickets will show up here.'
                  : 'Try a different tab to see the rest of your bookings.'
              }
              action={
                <Link
                  to="/"
                  className="inline-flex rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white"
                >
                  Discover events
                </Link>
              }
            />
          )}

          {!isPending &&
            !isError &&
            visible.map((booking) => {
              const cancelled = booking.status === 'cancelled';
              const started = new Date(booking.event.startsAt) <= new Date();
              const canCancel = !cancelled && !started;

              return (
                <article
                  key={booking.id}
                  className={cn(
                    'grid gap-5 rounded-3xl border p-5 sm:grid-cols-[auto_8.5rem_1fr_auto] sm:items-center',
                    cancelled
                      ? 'border-white/5 bg-white/[0.015] opacity-70'
                      : 'border-white/10 bg-panel/70',
                  )}
                >
                  <div className="flex items-center gap-3 sm:flex-col sm:gap-1 sm:rounded-2xl sm:border sm:border-white/10 sm:bg-white/5 sm:px-4 sm:py-3">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">
                      {monthLabel(booking.event.startsAt)}
                    </span>
                    <span className="font-display text-2xl font-semibold leading-none text-white">
                      {dayLabel(booking.event.startsAt)}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">
                      {weekdayLabel(booking.event.startsAt)}
                    </span>
                  </div>

                  <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-white/10 bg-ink sm:h-24 sm:w-34">
                    <img
                      src={getEventBanner(booking.event)}
                      alt=""
                      loading="lazy"
                      onError={fallbackBannerOnError(booking.event.category)}
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryChip category={booking.event.category} />
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em]',
                          cancelled
                            ? 'border-rose-400/25 bg-rose-400/10 text-rose-300'
                            : started
                              ? 'border-white/10 bg-white/5 text-white/40'
                              : 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
                        )}
                      >
                        {cancelled ? 'Cancelled' : started ? 'Completed' : 'Confirmed'}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/25">
                        {booking.event.eventCode}
                      </span>
                    </div>

                    <h2 className="mt-2 truncate font-display text-lg font-semibold text-white">
                      {booking.event.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-white/45">
                      <MapPin className="h-3.5 w-3.5" />
                      {booking.event.venue}
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/35">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarCheck className="h-3.5 w-3.5" />
                        {formatDateTime(booking.event.startsAt)}
                      </span>
                      <span>Booked {formatDateTime(booking.bookedAt)}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-white/8 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <div className="sm:text-right">
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                        {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
                        {formatPrice(booking.unitPrice)} each
                      </p>
                      <p className="font-display text-xl font-semibold text-white">
                        {formatPrice(booking.totalPrice)}
                      </p>
                    </div>

                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => setToCancel(booking)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-4 py-2 text-xs text-white/60 transition hover:border-rose-400/40 hover:text-rose-300"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Cancel booking
                      </button>
                    ) : (
                      <span className="text-right text-[11px] text-white/30">
                        {cancelled
                          ? `Cancelled ${booking.cancelledAt ? formatDateTime(booking.cancelledAt) : ''}`
                          : started
                            ? 'Event has started'
                            : `${formatTime(booking.event.startsAt)} start`}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
        </div>
      </section>

      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this booking?"
        description={
          toCancel
            ? `${toCancel.tickets} ${toCancel.tickets === 1 ? 'seat' : 'seats'} for ${toCancel.event.name} will be released. This cannot be undone.`
            : ''
        }
        confirmLabel="Cancel booking"
        pending={cancelMutation.isPending}
        onConfirm={() => {
          if (toCancel) cancelMutation.mutate(toCancel.id);
        }}
        onClose={() => {
          if (!cancelMutation.isPending) setToCancel(null);
        }}
      />
    </>
  );
}
