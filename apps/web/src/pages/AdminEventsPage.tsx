import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Armchair,
  CalendarPlus,
  CalendarX2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, deleteEvent, fetchAdminEvents } from '../lib/api';
import { fallbackBannerOnError, getEventBanner } from '../lib/banners';
import { cn } from '../lib/cn';
import { formatDateTime, formatPrice, dayLabel, monthLabel, weekdayLabel } from '../lib/format';
import type { Event } from '../lib/types';
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog';
import { EventFormDialog } from '../components/admin/EventFormDialog';
import { CategoryChip } from '../components/CategoryChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [seatTarget, setSeatTarget] = useState<Event | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  const { data: events, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-events'],
    queryFn: fetchAdminEvents,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: async () => {
      toast.success('Event deleted. Its bookings were removed too.');
      setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]);
    },
    onError: (deleteError) => toast.error(apiErrorMessage(deleteError)),
  });

  const stats = useMemo(() => {
    const list = events ?? [];
    return {
      total: list.length,
      upcoming: list.filter((event) => !event.hasStarted).length,
      soldOut: list.filter((event) => event.soldOut).length,
      seats: list.reduce((total, event) => total + event.seatsAvailable, 0),
    };
  }, [events]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(event: Event) {
    setEditing(event);
    setFormOpen(true);
  }

  return (
    <>
      <section className="border-b border-white/8 bg-gradient-to-b from-white/[0.03] to-transparent">
        <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-acid">
                Administrator
              </p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Event control room
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/50">
                Create events, edit details, top up inventory, and retire listings. Past events are
                included here for reference.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-acid px-5 py-3 text-sm font-semibold text-ink transition hover:bg-white"
            >
              <Plus className="h-4 w-4" />
              New event
            </button>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'All events', value: isPending ? '—' : stats.total.toString() },
              { label: 'Upcoming', value: isPending ? '—' : stats.upcoming.toString() },
              { label: 'Sold out', value: isPending ? '—' : stats.soldOut.toString() },
              { label: 'Seats open', value: isPending ? '—' : stats.seats.toLocaleString('en-IN') },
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
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-white">All events</h2>
          {isFetching && !isPending && (
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              <RefreshCw className="h-3 w-3 animate-spin" />
              Updating
            </span>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {isPending &&
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-3xl border border-white/8 bg-panel/60"
                aria-hidden="true"
              />
            ))}

          {isError && (
            <div className="rounded-3xl border border-rose-400/20 bg-rose-400/[0.06] px-6 py-12 text-center">
              <CalendarX2 className="mx-auto h-8 w-8 text-rose-300" />
              <h3 className="mt-4 font-display text-xl font-semibold text-white">
                We could not load events
              </h3>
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

          {!isPending && !isError && events && events.length === 0 && (
            <EmptyState
              icon={<CalendarPlus className="h-6 w-6" />}
              title="No events yet"
              description="Create your first event and it will appear on every member's dashboard right away."
              action={
                <button
                  type="button"
                  onClick={openCreate}
                  className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white"
                >
                  Create an event
                </button>
              }
            />
          )}

          {!isPending &&
            !isError &&
            events?.map((event) => (
              <article
                key={event.id}
                className="grid gap-4 rounded-3xl border border-white/10 bg-panel/70 p-4 transition hover:border-white/20 sm:grid-cols-[auto_8rem_1fr_auto] sm:items-center sm:p-5"
              >
                <div className="flex items-center gap-3 sm:w-20 sm:flex-col sm:gap-1 sm:rounded-2xl sm:border sm:border-white/10 sm:bg-white/5 sm:px-3 sm:py-2.5">
                  <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">
                    {monthLabel(event.startsAt)}
                  </span>
                  <span className="font-display text-2xl font-semibold leading-none text-white">
                    {dayLabel(event.startsAt)}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">
                    {weekdayLabel(event.startsAt)}
                  </span>
                </div>

                <div className="relative h-28 w-full overflow-hidden rounded-2xl border border-white/10 bg-ink sm:h-20 sm:w-32">
                  <img
                    src={getEventBanner(event)}
                    alt=""
                    loading="lazy"
                    onError={fallbackBannerOnError(event.category)}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryChip category={event.category} />
                    <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/30">
                      {event.eventCode}
                    </span>
                    {event.hasStarted && (
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                        Past
                      </span>
                    )}
                    {event.soldOut && (
                      <span className="rounded-full border border-rose-400/25 bg-rose-400/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-rose-300">
                        Sold out
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 line-clamp-2 font-display text-lg font-semibold text-white sm:truncate">
                    {event.name}
                  </h3>
                  <p className="truncate text-sm text-white/40">{event.venue}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/35">
                    <span>{formatDateTime(event.startsAt)}</span>
                    <span>
                      {formatPrice(event.price)} · {event.seatsAvailable}{' '}
                      {event.seatsAvailable === 1 ? 'seat' : 'seats'} left
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-white/8 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => openEdit(event)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs text-white/65 transition hover:border-white/30 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeatTarget(event)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs text-white/65 transition hover:border-acid/40 hover:text-acid"
                  >
                    <Armchair className="h-3.5 w-3.5" />
                    Seats
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(event)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-xs text-white/65 transition',
                      'hover:border-rose-400/40 hover:text-rose-300',
                    )}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
        </div>
      </section>

      <EventFormDialog open={formOpen} event={editing} onClose={() => setFormOpen(false)} />
      <AddSeatsDialog event={seatTarget} onClose={() => setSeatTarget(null)} />
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this event?"
        description={
          deleteTarget
            ? `${deleteTarget.name} and all ${deleteTarget.eventCode} bookings will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete event"
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        onClose={() => {
          if (!deleteMutation.isPending) setDeleteTarget(null);
        }}
      />
    </>
  );
}
