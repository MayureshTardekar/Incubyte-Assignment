import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import {
  dayLabel,
  formatDateTime,
  formatPrice,
  isBookable,
  monthLabel,
  pluralize,
  weekdayLabel,
} from '../lib/format';
import type { Event } from '../lib/types';
import { CategoryChip } from './CategoryChip';
import { PosterPicture } from './ticket/PosterPicture';

export function EventCard({
  event,
  onBook,
}: {
  event: Event;
  onBook: (event: Event) => void;
}) {
  const bookable = isBookable(event);
  const lowInventory = bookable && event.seatsAvailable <= 12;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface box-office-shadow transition hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        <PosterPicture
          event={event}
          alt={`${event.name} banner`}
          width={800}
          height={600}
          imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="rounded-lg border border-line-strong bg-surface/95 px-2.5 py-1.5 text-center box-office-shadow">
            <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-ink">
              {monthLabel(event.startsAt)}
            </span>
            <span className="block font-display text-xl font-semibold leading-none text-ink">
              {dayLabel(event.startsAt)}
            </span>
            <span className="mt-0.5 block font-mono text-[10px] text-muted">
              {weekdayLabel(event.startsAt)}
            </span>
          </div>

          <CategoryChip
            category={event.category}
            className="bg-surface/95 shadow-xs backdrop-blur-xs"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
          <span className="text-muted">ENC · {event.eventCode}</span>
          <span
            className={
              event.seatsAvailable === 0
                ? 'font-medium text-danger'
                : lowInventory
                  ? 'font-medium text-accent-ink'
                  : 'text-muted'
            }
          >
            {event.seatsAvailable > 0
              ? `${event.seatsAvailable} ${pluralize(event.seatsAvailable, 'seat')} left`
              : 'No seats left'}
          </span>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug text-ink">
          {event.name}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-ink-soft">
          <p className="flex items-center gap-2">
            <Clock3 className="h-3.5 w-3.5 shrink-0 text-accent-ink" />
            <span>{formatDateTime(event.startsAt)}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-ink" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>

        <div className="ticket-perforation my-4" />

        <div className="mt-auto flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Per ticket
            </p>
            <p className="font-display text-2xl font-semibold tracking-tight text-ink">
              {formatPrice(event.price)}
            </p>
          </div>

          <button
            type="button"
            disabled={!bookable}
            onClick={() => onBook(event)}
            className={
              bookable
                ? 'inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink'
                : 'inline-flex min-h-[44px] cursor-not-allowed items-center rounded-lg border border-line-strong bg-surface-2 px-4 py-2 text-sm font-medium text-muted'
            }
          >
            {event.hasStarted ? (
              'Already started'
            ) : event.soldOut || event.seatsAvailable === 0 ? (
              'Sold out'
            ) : (
              <>
                Book tickets
                <ArrowUpRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
