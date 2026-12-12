import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Minus, Plus, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, bookEvent } from '../lib/api';
import { formatPrice, pluralize } from '../lib/format';
import type { Event } from '../lib/types';
import { Modal } from './Modal';

interface BookingDialogProps {
  event: Event | null;
  onClose: () => void;
}

export function BookingDialog({ event, onClose }: BookingDialogProps) {
  const [tickets, setTickets] = useState(1);
  const queryClient = useQueryClient();
  const open = event !== null;

  useEffect(() => {
    if (open) setTickets(1);
  }, [open, event?.id]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!event) throw new Error('No event selected.');
      return bookEvent(event.id, tickets);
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
  const total = event.price * tickets;

  function setSafeTickets(next: number) {
    if (Number.isNaN(next)) return;
    setTickets(Math.min(Math.max(Math.round(next), 1), Math.max(max, 1)));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reserve your seats"
      description={`${event.name} · ${event.venue}`}
    >
      <form
        onSubmit={(formEvent) => {
          formEvent.preventDefault();
          mutation.mutate();
        }}
        className="space-y-5"
      >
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
              onClick={() => setSafeTickets(tickets - 1)}
              disabled={tickets <= 1}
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
              value={tickets}
              onChange={(changeEvent) => setSafeTickets(Number(changeEvent.target.value))}
              className="h-11 w-20 rounded-xl border border-white/12 bg-ink text-center font-display text-lg font-semibold text-white outline-none focus:border-acid"
            />
            <button
              type="button"
              onClick={() => setSafeTickets(tickets + 1)}
              disabled={tickets >= max}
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
        </div>

        <div className="flex items-center justify-between border-t border-white/8 pt-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
              Total
            </p>
            <p className="font-display text-2xl font-semibold text-acid">{formatPrice(total)}</p>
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
              disabled={mutation.isPending}
              className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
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
