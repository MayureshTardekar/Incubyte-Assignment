import { CalendarDays, Clock, MapPin, Ticket } from 'lucide-react';
import type { Event } from '../lib/types';
import { cn } from '../lib/cn';
import { dayLabel, formatPrice, formatTime, isBookable, monthLabel, weekdayLabel } from '../lib/format';
import { CategoryChip } from './CategoryChip';

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const bookable = isBookable(event);
  const lowStock = event.seatsAvailable > 0 && event.seatsAvailable <= 10;

  const label = event.hasStarted
    ? 'Already started'
    : event.soldOut
      ? 'Sold out'
      : 'Book tickets';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-panel/75 p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-panel">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full bg-acid/[0.06] blur-2xl transition group-hover:bg-acid/[0.12]"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/5">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-acid">
              {monthLabel(event.startsAt)}
            </span>
            <span className="font-display text-xl font-semibold leading-none text-white">
              {dayLabel(event.startsAt)}
            </span>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-xs text-white/55">
              <CalendarDays className="h-3.5 w-3.5" />
              {weekdayLabel(event.startsAt)}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-white/55">
              <Clock className="h-3.5 w-3.5" />
              {formatTime(event.startsAt)}
            </p>
          </div>
        </div>
        <CategoryChip category={event.category} />
      </div>

      <h3 className="relative mt-5 font-display text-xl font-semibold leading-snug text-white">
        {event.name}
      </h3>

      <p className="relative mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-white/50">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/30" />
        {event.venue}
      </p>

      <div className="relative mt-auto flex items-end justify-between gap-3 pt-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">From</p>
          <p className="font-display text-xl font-semibold text-white">
            {formatPrice(event.price)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em]',
              event.soldOut
                ? 'text-rose-300'
                : lowStock
                  ? 'text-amber-300'
                  : 'text-white/40',
            )}
          >
            <Ticket className="h-3 w-3" />
            {event.soldOut
              ? 'No seats left'
              : `${event.seatsAvailable} ${event.seatsAvailable === 1 ? 'seat' : 'seats'} left`}
          </span>

          <button
            type="button"
            onClick={() => onBook(event)}
            disabled={!bookable}
            className={cn(
              'rounded-full px-5 py-2.5 text-sm font-semibold transition',
              bookable
                ? 'bg-acid text-ink hover:bg-white'
                : 'cursor-not-allowed border border-white/10 bg-white/5 text-white/35',
            )}
          >
            {label}
          </button>
        </div>
      </div>
    </article>
  );
}
