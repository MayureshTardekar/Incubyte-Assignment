import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { addEventSeats, apiErrorMessage } from '../../lib/api';
import type { Event } from '../../lib/types';
import { Modal } from '../Modal';

export function AddSeatsDialog({
  event,
  onClose,
}: {
  event: Event | null;
  onClose: () => void;
}) {
  const [seats, setSeats] = useState('10');
  const queryClient = useQueryClient();

  useEffect(() => {
    if (event) setSeats('10');
  }, [event]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!event) throw new Error('No event selected.');
      return addEventSeats(event.id, Number(seats));
    },
    onSuccess: async (updated) => {
      toast.success(`${updated.name} now has ${updated.seatsAvailable} seats available.`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ]);
      onClose();
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (!event) return null;

  const amount = Number(seats);
  const valid = Number.isInteger(amount) && amount > 0;

  return (
    <Modal
      open={event !== null}
      onClose={onClose}
      title="Add seats"
      description={`${event.name} currently has ${event.seatsAvailable} seats available.`}
    >
      <form
        onSubmit={(submitEvent: FormEvent<HTMLFormElement>) => {
          submitEvent.preventDefault();
          if (valid) mutation.mutate();
        }}
        className="space-y-5"
      >
        <label className="block text-xs text-white/45">
          How many seats are you adding?
          <input
            type="number"
            min={1}
            value={seats}
            onChange={(inputEvent) => setSeats(inputEvent.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white focus:border-acid/50 focus:outline-none"
            autoFocus
          />
        </label>

        <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 text-sm text-white/55">
          New total:{' '}
          <span className="font-semibold text-acid">
            {event.seatsAvailable + (valid ? amount : 0)} seats
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/12 px-5 py-2.5 text-sm text-white/65 transition hover:border-white/25 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid || mutation.isPending}
            className="rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
          >
            {mutation.isPending ? 'Adding…' : `Add ${valid ? amount : ''} seats`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
