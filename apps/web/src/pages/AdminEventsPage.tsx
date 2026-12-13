import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarX2,
  Clock3,
  Edit3,
  MapPin,
  Plus,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { CategoryChip } from '../components/CategoryChip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { RouteMeta } from '../components/RouteMeta';
import { AddSeatsDialog } from '../components/admin/AddSeatsDialog';
import { EventFormDialog } from '../components/admin/EventFormDialog';
import { PosterPicture } from '../components/ticket/PosterPicture';
import { Stamp } from '../components/ticket/Stamp';
import { apiErrorMessage, deleteEvent, fetchAdminEvents } from '../lib/api';
import { cn } from '../lib/cn';
import { formatDateTime, formatPrice, pluralize } from '../lib/format';
import type { Event } from '../lib/types';

export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [seatTarget, setSeatTarget] = useState<Event | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);

  const { data: events = [], isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: fetchAdminEvents,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: () => {
      toast.success('Event deleted.');
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(apiErrorMessage(err));
    },
  });

  const upcomingCount = events.filter((e) => !e.hasStarted).length;
  const soldOutCount = events.filter((e) => e.soldOut || e.seatsAvailable === 0).length;
  const totalOpenSeats = events.reduce((sum, e) => sum + e.seatsAvailable, 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
      <RouteMeta title="Event control room · Encore" />

      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-line-strong bg-surface p-6 sm:flex-row sm:items-end sm:p-8 box-office-shadow">
        <div>
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent-ink">
            Box office backstage
          </p>
          <h1
            data-route-heading="true"
            tabIndex={-1}
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none sm:text-4xl"
          >
            Event control room
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
            Create upcoming listings, adjust details in the backstage drawer, restock open seats,
            or retire cancelled runs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-surface transition hover:bg-accent-ink box-office-shadow"
        >
          <Plus className="h-4 w-4" />
          Create event
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3.5 box-office-shadow">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">All shows</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {isPending ? '—' : events.length}
          </p>
        </div>
        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3.5 box-office-shadow">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Upcoming</p>
          <p className="mt-1 font-display text-2xl font-semibold text-accent-ink">
            {isPending ? '—' : upcomingCount}
          </p>
        </div>
        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3.5 box-office-shadow">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Sold out</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {isPending ? '—' : soldOutCount}
          </p>
        </div>
        <div className="rounded-xl border border-line-strong bg-surface px-4 py-3.5 box-office-shadow">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Seats open</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {isPending ? '—' : totalOpenSeats}
          </p>
        </div>
      </div>

      <div className="mt-6">
        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-line bg-surface box-office-shadow"
              />
            ))}
          </div>
        )}

        {isError && (
          <EmptyState
            icon={<CalendarX2 className="h-6 w-6" />}
            title="Could not load events"
            description={apiErrorMessage(error)}
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="min-h-[44px] rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink"
              >
                {isFetching ? 'Retrying...' : 'Retry'}
              </button>
            }
          />
        )}

        {!isPending && !isError && events.length === 0 && (
          <EmptyState
            icon={<PlusCircle className="h-6 w-6" />}
            title="No events published yet"
            description="Create your first event listing to open ticket sales on Encore."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
                className="min-h-[44px] rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink"
              >
                Create event
              </button>
            }
          />
        )}

        {!isPending && !isError && events.length > 0 && (
          <div className="space-y-4">
            {events.map((item) => (
              <article
                key={item.id}
                className={cn(
                  'flex flex-col gap-4 overflow-hidden rounded-2xl border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between',
                  item.hasStarted
                    ? 'border-line bg-surface-2/75 opacity-85'
                    : 'border-line-strong bg-surface box-office-shadow',
                )}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2 sm:h-24 sm:w-36">
                    <PosterPicture event={item} alt={item.name} width={400} height={300} />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CategoryChip category={item.category} />
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                        ENC · {item.eventCode}
                      </span>
                      {item.hasStarted && <Stamp label="Past" variant="ink" />}
                      {!item.hasStarted && item.soldOut && <Stamp label="Sold out" variant="accent" />}
                    </div>

                    <h2 className="mt-2 line-clamp-2 font-display text-xl font-semibold leading-snug text-ink">
                      {item.name}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                      <span className="flex items-center gap-1.5">
                        <Clock3 className="h-3.5 w-3.5 shrink-0 text-accent-ink" />
                        {formatDateTime(item.startsAt)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-ink" />
                        {item.venue}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 lg:border-t-0 lg:pt-0">
                  <div className="lg:text-right">
                    <p className="font-display text-xl font-semibold text-ink">
                      {formatPrice(item.price)}
                    </p>
                    <p
                      className={cn(
                        'font-mono text-xs',
                        item.seatsAvailable === 0 ? 'font-medium text-danger' : 'text-muted',
                      )}
                    >
                      {item.seatsAvailable} {pluralize(item.seatsAvailable, 'seat')} left
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSeatTarget(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-line-strong bg-paper px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
                    >
                      <PlusCircle className="h-4 w-4 text-accent-ink" />
                      Seats
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item);
                        setFormOpen(true);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-line-strong bg-paper px-3.5 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-danger/35 bg-surface px-3.5 py-2 text-sm font-medium text-danger transition hover:bg-danger/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <EventFormDialog
        open={formOpen}
        event={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <AddSeatsDialog event={seatTarget} onClose={() => setSeatTarget(null)} />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this event?"
        description={
          deleteTarget
            ? `${deleteTarget.name} (${deleteTarget.eventCode}) and all of its associated bookings will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete event"
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
