import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiErrorMessage, createEvent, updateEvent } from '../../lib/api';
import { fallbackBannerOnError, getEventBanner } from '../../lib/banners';
import { toDateTimeLocal } from '../../lib/format';
import type { Event, EventPayload } from '../../lib/types';
import { Modal } from '../Modal';

interface EventFormDialogProps {
  open: boolean;
  event: Event | null;
  onClose: () => void;
}

const blank = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  startsAt: '',
  price: '',
  seatsAvailable: '100',
  imageUrl: '',
};

function isValidOptionalBannerUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return value.length > 1;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

type FormState = typeof blank;

export function EventFormDialog({ open, event, onClose }: EventFormDialogProps) {
  const [form, setForm] = useState<FormState>(blank);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const editing = event !== null;

  useEffect(() => {
    if (!open) return;

    setError(null);
    setForm(
      event
        ? {
            eventCode: event.eventCode,
            name: event.name,
            venue: event.venue,
            category: event.category,
            startsAt: toDateTimeLocal(event.startsAt),
            price: String(event.price),
            seatsAvailable: String(event.seatsAvailable),
            imageUrl: event.imageUrl ?? '',
          }
        : blank,
    );
  }, [open, event]);

  const mutation = useMutation({
    mutationFn: async (payload: EventPayload) => {
      if (event) return updateEvent(event.id, payload);
      return createEvent(payload);
    },
    onSuccess: async (saved) => {
      toast.success(editing ? `${saved.name} updated.` : `${saved.name} is live.`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-events'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ]);
      onClose();
    },
    onError: (mutationError) => setError(apiErrorMessage(mutationError)),
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    setError(null);

    if (form.eventCode.trim().length < 2) return setError('Event code must be at least 2 characters.');
    if (form.name.trim().length < 2) return setError('Give the event a name.');
    if (form.venue.trim().length < 2) return setError('Add a venue.');
    if (!form.startsAt) return setError('Choose a date and start time.');

    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) return setError('Enter a ticket price above zero.');

    const seats = Number(form.seatsAvailable);
    if (!editing && (!Number.isInteger(seats) || seats < 1)) {
      return setError('Seats must be a whole number of at least 1.');
    }

    const trimmedImageUrl = form.imageUrl.trim();
    if (!isValidOptionalBannerUrl(trimmedImageUrl)) {
      return setError('Enter a valid http(s) banner URL or leave blank for category artwork.');
    }

    const payload: EventPayload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim() || 'other',
      startsAt: new Date(form.startsAt).toISOString(),
      price,
      seatsAvailable: event ? event.seatsAvailable : seats,
      imageUrl: trimmedImageUrl || null,
    };

    mutation.mutate(payload);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!mutation.isPending) onClose();
      }}
      title={editing ? 'Edit event' : 'Create an event'}
      description={
        editing
          ? 'Update the details. Use Add seats to change inventory.'
          : 'New events appear on the dashboard as soon as you publish.'
      }
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-white/45">
            Event code
            <input
              value={form.eventCode}
              onChange={(inputEvent) => update('eventCode', inputEvent.target.value)}
              placeholder="ENC-001"
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm uppercase text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            Category
            <input
              list="encore-categories"
              value={form.category}
              onChange={(inputEvent) => update('category', inputEvent.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
            <datalist id="encore-categories">
              {['concert', 'music', 'conference', 'comedy', 'sports', 'theatre'].map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </label>
        </div>

        <label className="block text-xs text-white/45">
          Event name
          <input
            value={form.name}
            onChange={(inputEvent) => update('name', inputEvent.target.value)}
            placeholder="Sunburn Arena"
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
          />
        </label>

        <label className="block text-xs text-white/45">
          Venue
          <input
            value={form.venue}
            onChange={(inputEvent) => update('venue', inputEvent.target.value)}
            placeholder="Mahalaxmi Lawns, Mumbai"
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-white/45">
            Starts at
            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(inputEvent) => update('startsAt', inputEvent.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            Ticket price (₹)
            <input
              type="number"
              min={1}
              step="0.01"
              value={form.price}
              onChange={(inputEvent) => update('price', inputEvent.target.value)}
              placeholder="1499.50"
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>
        </div>

        {!editing && (
          <label className="block text-xs text-white/45">
            Seats available
            <input
              type="number"
              min={1}
              value={form.seatsAvailable}
              onChange={(inputEvent) => update('seatsAvailable', inputEvent.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white focus:border-acid/50 focus:outline-none"
            />
          </label>
        )}

        <div className="space-y-2">
          <label className="block text-xs text-white/45">
            Banner image URL (optional)
            <input
              type="url"
              value={form.imageUrl}
              onChange={(inputEvent) => update('imageUrl', inputEvent.target.value)}
              placeholder="Leave blank to use automatic category artwork"
              className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>
          <div className="relative h-24 overflow-hidden rounded-xl border border-white/10 bg-ink">
            <img
              src={getEventBanner({
                imageUrl: isValidOptionalBannerUrl(form.imageUrl.trim())
                  ? form.imageUrl.trim() || null
                  : null,
                category: form.category,
              })}
              alt=""
              onError={fallbackBannerOnError(form.category)}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
            />
            <span className="absolute bottom-2 left-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/80">
              {form.imageUrl.trim() ? 'Custom banner preview' : `${form.category || 'default'} artwork preview`}
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-white/8 pt-4">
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
            {mutation.isPending ? 'Saving…' : editing ? 'Save changes' : 'Publish event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
