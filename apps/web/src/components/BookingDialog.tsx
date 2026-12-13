import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Minus, Plus, TicketCheck } from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, bookEvent } from '../lib/api';
import { MAX_BOOKING_TICKETS } from '../lib/constants';
import { formatDateTime, formatPrice, pluralize } from '../lib/format';
import type { Event } from '../lib/types';
import { cn } from '../lib/cn';
import { Modal } from './Modal';
import { Barcode } from './ticket/Barcode';
import { PosterPicture } from './ticket/PosterPicture';
import { Stamp } from './ticket/Stamp';

const QUICK_QUANTITIES = [1, 2, 4];

export function BookingDialog({
  event,
  onClose,
}: {
  event: Event | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [rawCount, setRawCount] = useState('1');
  const [serverError, setServerError] = useState<string | null>(null);
  const inputId = useId();
  const errorAlertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRawCount('1');
    setServerError(null);
  }, [event?.id]);

  useEffect(() => {
    if (serverError) {
      errorAlertRef.current?.focus();
    }
  }, [serverError]);

  const mutation = useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      bookEvent(eventId, tickets),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['bookings', 'me'] });
      toast.success(
        `${booking.tickets} ${pluralize(booking.tickets, 'ticket')} booked for ${booking.event.name}.`,
      );
      onClose();
    },
    onError: (err) => {
      const message = apiErrorMessage(err);
      setServerError(message);
      toast.error(message);
    },
  });

  if (!event) return null;

  const activeEvent = event;
  const maxAllowed = Math.max(0, Math.min(activeEvent.seatsAvailable, MAX_BOOKING_TICKETS));
  const parsed = Number(rawCount);
  const validInteger = rawCount.trim() !== '' && Number.isInteger(parsed);

  let validationError: string | null = null;
  if (!validInteger || parsed < 1) {
    validationError = 'Enter a whole number of at least 1 ticket.';
  } else if (parsed > activeEvent.seatsAvailable) {
    validationError = `Only ${activeEvent.seatsAvailable} ${pluralize(activeEvent.seatsAvailable, 'seat')} are available for this event.`;
  } else if (parsed > MAX_BOOKING_TICKETS) {
    validationError = `You can book at most ${MAX_BOOKING_TICKETS} tickets in one order.`;
  }

  const safeCount = validInteger && parsed >= 1 ? Math.min(parsed, maxAllowed || 1) : 1;
  const total = activeEvent.price * (validInteger && parsed >= 1 ? parsed : 0);

  function stepBy(delta: number) {
    setServerError(null);
    const next = Math.min(Math.max(1, safeCount + delta), Math.max(1, maxAllowed));
    setRawCount(String(next));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (validationError) return;
    setServerError(null);
    mutation.mutate({ eventId: activeEvent.id, tickets: parsed });
  }

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      variant="sheet"
      title={activeEvent.name}
      description={`${activeEvent.venue} · ${formatDateTime(activeEvent.startsAt)}`}
      className="sm:max-w-2xl"
      bodyClassName="p-0 sm:p-0"
    >
      <div className="grid sm:grid-cols-12">
        <aside className="flex flex-col justify-between border-b border-line bg-surface-2/65 p-5 sm:col-span-5 sm:border-b-0 sm:border-r">
          <div>
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-line-strong bg-surface-2">
              <PosterPicture event={activeEvent} alt={activeEvent.name} width={800} height={600} />
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              <span>ENC · {activeEvent.eventCode}</span>
              <span className="font-medium text-ink">{activeEvent.seatsAvailable} left</span>
            </div>

            <div className="mt-2 flex items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs">
              <span className="text-muted">Per ticket</span>
              <span className="font-semibold text-ink">{formatPrice(activeEvent.price)}</span>
            </div>
          </div>

          <div className="mt-4 hidden border-t border-dashed border-line-strong pt-4 sm:block">
            <div className="flex items-center justify-between gap-2">
              <Stamp label="Reserve pass" variant="ink" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                MAX {maxAllowed}
              </span>
            </div>
            <Barcode seed={`${activeEvent.id}-${activeEvent.eventCode}`} className="mt-3 h-6 w-full" />
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="flex flex-col justify-between p-5 pb-0 sm:col-span-7 sm:p-6 sm:pb-0">
          <div className="space-y-4">
            {serverError && (
              <div
                ref={errorAlertRef}
                role="alert"
                tabIndex={-1}
                className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger focus:outline-none"
              >
                {serverError}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor={inputId}
                  className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink-soft"
                >
                  Tickets
                </label>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  MAX {maxAllowed}
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  disabled={safeCount <= 1 || mutation.isPending}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line-strong bg-paper text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Remove one ticket"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <input
                  id={inputId}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxAllowed}
                  step={1}
                  value={rawCount}
                  onChange={(e) => {
                    setServerError(null);
                    setRawCount(e.target.value);
                  }}
                  className="h-11 w-full rounded-lg border border-line-strong bg-paper px-4 text-center font-mono text-base font-medium text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-lg"
                />

                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  disabled={safeCount >= maxAllowed || mutation.isPending}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line-strong bg-paper text-ink transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Add one ticket"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {QUICK_QUANTITIES.map((qty) => {
                  const selected = validInteger && parsed === qty;
                  const disabled = qty > maxAllowed || mutation.isPending;
                  return (
                    <button
                      key={qty}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        setServerError(null);
                        setRawCount(String(qty));
                      }}
                      aria-label={`Select ${qty} ${pluralize(qty, 'ticket')}`}
                      className={cn(
                        'min-h-[36px] rounded-md border px-3 py-1 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-40',
                        selected
                          ? 'border-ink bg-ink text-surface'
                          : 'border-line-strong bg-paper text-ink-soft hover:bg-surface-2 hover:text-ink',
                      )}
                    >
                      ×{qty}
                    </button>
                  );
                })}
              </div>

              {validationError && (
                <p role="alert" className="mt-2 text-sm font-medium text-danger">
                  {validationError}
                </p>
              )}
            </div>

            <div className="ticket-perforation" />

            <div className="rounded-xl border border-line bg-paper px-4 py-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    Total payable (INR)
                  </span>
                  <span className="text-xs text-muted">
                    {validInteger && parsed > 0
                      ? `${parsed} ${pluralize(parsed, 'pass')} locked at booking`
                      : 'Enter a valid quantity'}
                  </span>
                </div>
                <span className="font-display text-2xl font-semibold text-ink">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 z-10 -mx-5 mt-5 border-t border-line bg-surface px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6">
            <button
              type="submit"
              disabled={Boolean(validationError) || mutation.isPending}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Reserving seats...
                </>
              ) : (
                <>
                  <TicketCheck className="h-4 w-4" />
                  Confirm booking
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
