import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarPlus,
  CalendarX2,
  Clock3,
  MapPin,
  Printer,
  Share2,
  Ticket,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { CategoryChip } from '../components/CategoryChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { RouteMeta } from '../components/RouteMeta';
import { Barcode } from '../components/ticket/Barcode';
import { PosterPicture } from '../components/ticket/PosterPicture';
import { Stamp } from '../components/ticket/Stamp';
import { apiErrorMessage, cancelBooking, fetchMyBookings } from '../lib/api';
import { downloadBookingIcs } from '../lib/calendar';
import { cn } from '../lib/cn';
import {
  dayLabel,
  formatDateTime,
  formatPrice,
  monthLabel,
  pluralize,
} from '../lib/format';
import type { Booking } from '../lib/types';

type Tab = 'all' | 'confirmed' | 'cancelled';

export function MyBookingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('all');
  const [toCancel, setToCancel] = useState<Booking | null>(null);

  const { data: bookings = [], isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['bookings', 'me'],
    queryFn: fetchMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Booking cancelled. Your seats are back on sale.');
      setToCancel(null);
    },
    onError: (err) => {
      toast.error(apiErrorMessage(err));
    },
  });

  const filtered = bookings.filter((booking) => (tab === 'all' ? true : booking.status === tab));
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;
  const upcomingCount = bookings.filter(
    (b) => b.status === 'confirmed' && new Date(b.event.startsAt) > new Date(),
  ).length;
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function handleShare(booking: Booking) {
    try {
      await navigator.share({
        title: `${booking.event.name} — Encore Pass`,
        text: `${booking.tickets} ${pluralize(booking.tickets, 'pass')} for ${booking.event.name} at ${booking.event.venue} (${formatDateTime(booking.event.startsAt)})`,
      });
    } catch {
      // User dismissed native share sheet cleanly.
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
      <RouteMeta title="My bookings · Encore" />

      <div
        data-print-hide="true"
        className="flex flex-col justify-between gap-6 rounded-2xl border border-line-strong bg-surface p-6 sm:flex-row sm:items-end sm:p-8 box-office-shadow"
      >
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
            Boarding passes &amp; receipts
          </p>
          <h1
            data-route-heading="true"
            tabIndex={-1}
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none sm:text-4xl"
          >
            My bookings
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
            Every booking keeps its unit and total rupee snapshot, barcode reference, calendar
            export, and pre-start cancellation status.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Upcoming</p>
            <p className="mt-1 font-display text-2xl font-semibold text-accent-ink">
              {isPending ? '—' : upcomingCount}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Confirmed</p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {isPending ? '—' : confirmedCount}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-paper px-3 py-3 sm:px-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Cancelled</p>
            <p className="mt-1 font-display text-2xl font-semibold text-muted">
              {isPending ? '—' : cancelledCount}
            </p>
          </div>
        </div>
      </div>

      <div
        data-print-hide="true"
        className="mt-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div
          role="group"
          aria-label="Filter bookings by status"
          className="inline-flex rounded-xl border border-line-strong bg-surface p-1 box-office-shadow"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'confirmed', label: 'Confirmed' },
              { id: 'cancelled', label: 'Cancelled' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  'min-h-[44px] rounded-lg px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.14em] transition',
                  active
                    ? 'bg-ink text-surface'
                    : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <Link
          to="/events"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
        >
          Browse events &rarr;
        </Link>
      </div>

      <div className="mt-6">
        {isPending && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-2xl border border-line bg-surface box-office-shadow"
              />
            ))}
          </div>
        )}

        {isError && (
          <EmptyState
            icon={<CalendarX2 className="h-6 w-6" />}
            title="Could not load your bookings"
            description={apiErrorMessage(error)}
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="min-h-[44px] rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink"
              >
                {isFetching ? 'Retrying...' : 'Try again'}
              </button>
            }
          />
        )}

        {!isPending && !isError && filtered.length === 0 && (
          <EmptyState
            icon={<Ticket className="h-6 w-6" />}
            title={tab === 'all' ? 'No tickets booked yet' : `No ${tab} bookings`}
            description={
              tab === 'all'
                ? 'Explore upcoming concerts, comedy nights, matches, and summits to claim your first seat.'
                : `You have no ${tab} bookings at the moment.`
            }
            action={
              <Link
                to="/events"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-surface transition hover:bg-accent-ink"
              >
                Explore upcoming events
              </Link>
            }
          />
        )}

        {!isPending && !isError && filtered.length > 0 && (
          <div className="space-y-5">
            {filtered.map((booking) => {
              const hasStarted = new Date(booking.event.startsAt) <= new Date();
              const isCancelled = booking.status === 'cancelled';
              const canCancel = booking.status === 'confirmed' && !hasStarted;

              return (
                <article
                  key={booking.id}
                  data-print-pass="true"
                  className={cn(
                    'flex flex-col overflow-hidden rounded-2xl border transition md:flex-row',
                    isCancelled
                      ? 'border-line bg-surface-2'
                      : 'border-line-strong bg-surface box-office-shadow',
                  )}
                >
                  <div className={cn('relative h-40 w-full shrink-0 overflow-hidden bg-surface-2 md:h-auto md:w-52', isCancelled && 'grayscale-[0.55]')}>
                    <PosterPicture
                      event={booking.event}
                      alt={booking.event.name}
                      width={400}
                      height={300}
                    />
                    <div className="absolute left-3 top-3 rounded-lg border border-line-strong bg-surface/95 px-2.5 py-1.5 text-center box-office-shadow">
                      <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-accent-ink">
                        {monthLabel(booking.event.startsAt)}
                      </span>
                      <span className="block font-display text-lg font-semibold leading-none text-ink">
                        {dayLabel(booking.event.startsAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryChip category={booking.event.category} />
                          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                            ENC · {booking.event.eventCode}
                          </span>
                        </div>
                        <Stamp
                          label={isCancelled ? 'Cancelled' : hasStarted ? 'Past show' : 'Confirmed'}
                          variant={isCancelled ? 'cancelled' : hasStarted ? 'ink' : 'confirmed'}
                        />
                      </div>

                      <h2 className="mt-3 font-display text-2xl font-semibold text-ink">
                        {booking.event.name}
                      </h2>

                      <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-soft">
                        <span className="flex items-center gap-1.5">
                          <Clock3 className="h-3.5 w-3.5 text-accent-ink" />
                          {formatDateTime(booking.event.startsAt)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-accent-ink" />
                          {booking.event.venue}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono">
                          Booked {formatDateTime(booking.bookedAt)}
                        </span>
                        {isCancelled && booking.cancelledAt && (
                          <span className="font-mono text-danger">
                            · Cancelled {formatDateTime(booking.cancelledAt)}
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-sm font-medium text-ink">
                        {booking.tickets} {pluralize(booking.tickets, 'ticket')} ×{' '}
                        {formatPrice(booking.unitPrice)} ={' '}
                        <span className="font-display text-lg font-semibold">
                          {formatPrice(booking.totalPrice)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 border-t border-dashed border-line-strong bg-paper/70 p-5 md:w-64 md:border-l md:border-t-0">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                        <span>Stub ref</span>
                        <span className="text-ink">#{booking.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <Barcode seed={booking.id} className="mt-2.5 h-7 w-full" />
                    </div>

                    <div data-print-hide="true" className="flex flex-wrap gap-2">
                      {!isCancelled && (
                        <button
                          type="button"
                          onClick={() => downloadBookingIcs(booking)}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs font-medium text-ink transition hover:bg-surface-2"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-accent-ink" />
                          Add to calendar
                        </button>
                      )}

                      {!isCancelled && (
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs font-medium text-ink transition hover:bg-surface-2"
                          aria-label={`Print pass for ${booking.event.name}`}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print
                        </button>
                      )}

                      {!isCancelled && canShare && (
                        <button
                          type="button"
                          onClick={() => handleShare(booking)}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs font-medium text-ink transition hover:bg-surface-2"
                          aria-label={`Share pass for ${booking.event.name}`}
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => setToCancel(booking)}
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-danger/35 bg-surface px-4 py-2 text-sm font-medium text-danger transition hover:bg-danger/10"
                        >
                          <XCircle className="h-4 w-4" />
                          Cancel booking
                        </button>
                      ) : booking.status === 'confirmed' ? (
                        <span className="w-full text-center font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                          Event has started
                        </span>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this booking?"
        description={
          toCancel
            ? `${toCancel.tickets} ${pluralize(toCancel.tickets, 'seat')} for ${toCancel.event.name} will be released. This cannot be undone.`
            : ''
        }
        confirmLabel="Cancel booking"
        pending={cancelMutation.isPending}
        onConfirm={() => {
          if (toCancel) cancelMutation.mutate(toCancel.id);
        }}
        onClose={() => setToCancel(null)}
      />
    </div>
  );
}
