import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, bookEvent } from '../lib/api';
import { fallbackBannerOnError, getEventBanner } from '../lib/banners';
import { formatDateTime, formatPrice, pluralize } from '../lib/format';
import type { Event } from '../lib/types';
import { CategoryChip } from './CategoryChip';
import { Modal } from './Modal';

interface BookingDialogProps {
  event: Event | null;
  onClose: () => void;
}

export function BookingDialog({ event, onClose }: BookingDialogProps) {
  const [rawTickets, setRawTickets] = useState('1');
  const queryClient = useQueryClient();
  const open = event !== null;

  useEffect(() => {
    if (open) setRawTickets('1');
  }, [open, event?.id]);

  const mutation = useMutation({
    mutationFn: async (ticketCount: number) => {
      if (!event) throw new Error('No event selected.');
      return bookEvent(event.id, ticketCount);
    },
    onSuccess: async (booking) => {
      toast.success(
        `${booking.tickets} ${pluralize(booking.tickets, 'ticket')} booked for ${booking.event.name}.`,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['events'] }),
        queryClient.invalidateQueries({ queryKey: ['bookings'] }),
      ]);
      onClose();
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (!event) return null;

  const max = event.seatsAvailable;
  const trimmed = rawTickets.trim();
  const parsedTickets = trimmed === '' ? Number.NaN : Number(trimmed);
  const isWholePositive = Number.isInteger(parsedTickets) && parsedTickets >= 1;

  const validationError = !isWholePositive
    ? 'Enter a whole number of at least 1 ticket.'
    : parsedTickets > max
      ? `Only ${max} ${pluralize(max, 'seat')} ${max === 1 ? 'is' : 'are'} available for this event.`
      : null;

  const total = validationError === null ? event.price * parsedTickets : null;

  function stepTickets(delta: number) {
    const base = isWholePositive ? parsedTickets : 1;
    const next = Math.min(Math.max(base + delta, 1), Math.max(max, 1));
    setRawTickets(String(next));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reserve your seats"
      description={`${event.name} · ${event.venue}`}
    >
      <form
        noValidate
        onSubmit={(formEvent) => {
          formEvent.preventDefault();
          if (validationError === null) {
            mutation.mutate(parsedTickets);
          }
        }}
        className="space-y-5"
      >
        <div className="relative h-28 overflow-hidden rounded-2xl border border-white/10 bg-ink">
          <img
            src={getEventBanner(event)}
            alt=""
            onError={fallbackBannerOnError(event.category)}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-black/20"
          />
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <CategoryChip category={event.category} className="bg-ink/80 backdrop-blur-md" />
            <span className="rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[10px] text-white/80 backdrop-blur-md">
              {formatDateTime(event.startsAt)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Price</p>
            <p className="font-display text-lg font-semibold text-white">
              {formatPrice(event.price)}{' '}
              <span className="text-sm font-normal text-white/40">per ticket</span>
            </p>
          </div>
          <span className="rounded-full border border-acid/25 bg-acid/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-acid">
            {max} left
          </span>
        </div>

        <div>
          <label
            htmlFor="ticket-count"
            className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/45"
          >
            Tickets
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => stepTickets(-1)}
              disabled={isWholePositive && parsedTickets <= 1}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/12 text-white transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Remove one ticket"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={max}
              step={1}
              value={rawTickets}
              onChange={(changeEvent) => setRawTickets(changeEvent.target.value)}
              aria-invalid={validationError !== null}
              className="h-11 w-20 rounded-xl border border-white/12 bg-ink text-center font-display text-lg font-semibold text-white outline-none focus:border-acid"
            />
            <button
              type="button"
              onClick={() => stepTickets(1)}
              disabled={isWholePositive && parsedTickets >= max}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/12 text-white transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Add one ticket"
            >
              <Plus className="h-4 w-4" />
            </button>
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-white/40">
              <Ticket className="h-3.5 w-3.5" />
              Max {max}
            </span>
          </div>
          {validationError && (
            <p role="alert" className="mt-2 text-xs text-rose-300">
              {validationError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/8 pt-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
              Total
            </p>
            <p className="font-display text-2xl font-semibold text-acid">
              {total !== null ? formatPrice(total) : '—'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/12 px-5 py-2.5 text-sm text-white/65 transition hover:border-white/25 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={validationError !== null || mutation.isPending}
              className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? 'Booking…' : 'Confirm booking'}
            </button>
          </div>
        </div>
        <p className="text-center text-[11px] leading-relaxed text-white/35">
          Your booking captures today&apos;s price. You can cancel any time before the event starts.
        </p>
      </form>
    </Modal>
  );
}
