import { useEffect, useId, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { addEventSeats, apiErrorMessage } from '../../lib/api';
import { pluralize } from '../../lib/format';
import type { Event } from '../../lib/types';
import { Modal } from '../Modal';

export function AddSeatsDialog({
  event,
  onClose,
}: {
  event: Event | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [seats, setSeats] = useState('10');
  const inputId = useId();

  useEffect(() => {
    if (event) setSeats('10');
  }, [event]);

  const mutation = useMutation({
    mutationFn: () => {
      if (!event) throw new Error('No event selected');
      return addEventSeats(event.id, Number(seats));
    },
    onSuccess: (updated) => {
      toast.success(`${updated.name} now has ${updated.seatsAvailable} seats available.`);
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
    onError: (err) => {
      toast.error(apiErrorMessage(err));
    },
  });

  if (!event) return null;

  const amount = Number(seats);
  const valid = Number.isInteger(amount) && amount >= 1 && amount <= 100_000;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (valid) mutation.mutate();
  }

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      title="Add seats"
      description={`${event.name} currently has ${event.seatsAvailable} ${pluralize(event.seatsAvailable, 'seat')} available.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor={inputId}
            className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
          >
            How many seats are you adding?
          </label>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={1}
            max={100000}
            value={seats}
            onChange={(inputEvent) => setSeats(inputEvent.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 font-mono text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
          />
          {!valid && (
            <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
              Enter a whole number between 1 and 100,000.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between rounded-xl border border-line bg-paper px-4 py-3 text-sm">
          <span className="text-muted">New total available</span>
          <span className="font-mono font-semibold text-ink">
            {event.seatsAvailable + (valid ? amount : 0)} seats
          </span>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-line-strong bg-paper px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid || mutation.isPending}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:opacity-50"
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {mutation.isPending ? 'Adding...' : `Add ${valid ? amount : ''} seats`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
