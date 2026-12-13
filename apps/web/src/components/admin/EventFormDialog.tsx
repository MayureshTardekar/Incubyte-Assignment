import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiErrorMessage, createEvent, updateEvent } from '../../lib/api';
import { getCategoryBanner } from '../../lib/banners';
import { toDateTimeLocal } from '../../lib/format';
import type { Event, EventPayload } from '../../lib/types';
import { Modal } from '../Modal';
import { PosterPicture } from '../ticket/PosterPicture';

const CATEGORIES = ['concert', 'music', 'conference', 'comedy', 'sports', 'theatre'];

function isSafeBannerInput(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (trimmed.startsWith('/images/')) return !trimmed.includes('..');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function EventFormDialog({
  open,
  event,
  onClose,
}: {
  open: boolean;
  event: Event | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = event !== null;

  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [startsAt, setStartsAt] = useState('');
  const [price, setPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('50');
  const [imageUrl, setImageUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (event) {
      setEventCode(event.eventCode);
      setName(event.name);
      setVenue(event.venue);
      setCategory(event.category);
      setStartsAt(toDateTimeLocal(event.startsAt));
      setPrice(String(event.price));
      setSeatsAvailable(String(event.seatsAvailable));
      setImageUrl(event.imageUrl ?? '');
    } else {
      setEventCode('');
      setName('');
      setVenue('');
      setCategory('concert');
      setStartsAt('');
      setPrice('');
      setSeatsAvailable('50');
      setImageUrl('');
    }
  }, [open, event]);

  const mutation = useMutation({
    mutationFn: (payload: EventPayload) => {
      if (isEdit && event) {
        return updateEvent(event.id, {
          eventCode: payload.eventCode,
          name: payload.name,
          venue: payload.venue,
          category: payload.category,
          startsAt: payload.startsAt,
          price: payload.price,
          imageUrl: payload.imageUrl ?? null,
        });
      }
      return createEvent(payload);
    },
    onSuccess: (saved) => {
      toast.success(isEdit ? `Updated ${saved.name}.` : `${saved.name} is live.`);
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      onClose();
    },
    onError: (err) => {
      const msg = apiErrorMessage(err);
      setFormError(msg);
      toast.error(msg);
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (eventCode.trim().length < 2) {
      setFormError('Event code must be at least 2 characters.');
      return;
    }
    if (name.trim().length < 2) {
      setFormError('Event name is required.');
      return;
    }
    if (venue.trim().length < 2) {
      setFormError('Venue is required.');
      return;
    }
    if (!startsAt) {
      setFormError('Pick a valid start date and time.');
      return;
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setFormError('Enter a valid non-negative price in rupees.');
      return;
    }
    const numericSeats = Number(seatsAvailable);
    if (!isEdit && (!Number.isInteger(numericSeats) || numericSeats < 1)) {
      setFormError('Initial seats must be a whole number of at least 1.');
      return;
    }
    if (!isSafeBannerInput(imageUrl)) {
      setFormError('Enter a valid http(s) banner URL or /images/... path.');
      return;
    }

    const trimmedBanner = imageUrl.trim();
    mutation.mutate({
      eventCode: eventCode.trim().toUpperCase(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim().toLowerCase(),
      startsAt: new Date(startsAt).toISOString(),
      price: numericPrice,
      seatsAvailable: numericSeats,
      imageUrl: trimmedBanner ? trimmedBanner : null,
    });
  }

  const previewBanner = imageUrl.trim()
    ? isSafeBannerInput(imageUrl)
      ? imageUrl.trim()
      : getCategoryBanner(category)
    : getCategoryBanner(category);

  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="drawer"
      title={isEdit ? `Edit ${event?.eventCode}` : 'Create event'}
      description={
        isEdit
          ? 'Update details or artwork. Seat inventory stays controlled via Add seats.'
          : 'Publish a new listing to the live Encore box office.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 pb-6" noValidate>
        <div className="overflow-hidden rounded-xl border border-line bg-paper p-2">
          <div className="aspect-[16/9] overflow-hidden rounded-lg bg-surface-2">
            <PosterPicture
              event={{ imageUrl: previewBanner, category, eventCode }}
              alt={name || 'Event banner preview'}
              width={800}
              height={450}
            />
          </div>
          <p className="mt-2 px-1 font-mono text-[11px] text-muted">
            Preview uses custom artwork when valid, or the category poster otherwise.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {formError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-code"
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Event code
            </label>
            <input
              id="event-code"
              type="text"
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              placeholder="ENC-2026"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 font-mono text-base uppercase text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="event-category"
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Category
            </label>
            <input
              id="event-category"
              type="text"
              list="encore-event-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="concert, music, comedy..."
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
            <datalist id="encore-event-categories">
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label
            htmlFor="event-name"
            className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
          >
            Event name
          </label>
          <input
            id="event-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Midnight Jazz Quartet"
            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="event-venue"
            className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
          >
            Venue
          </label>
          <input
            id="event-venue"
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Blue Frog, Mumbai"
            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="event-starts-at"
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Starts at
            </label>
            <input
              id="event-starts-at"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="event-price"
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Ticket price (₹)
            </label>
            <input
              id="event-price"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1200"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 font-mono text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {!isEdit && (
          <div>
            <label
              htmlFor="event-seats"
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Seats available
            </label>
            <input
              id="event-seats"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 font-mono text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="event-banner-url"
            className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
          >
            Banner image URL (optional)
          </label>
          <input
            id="event-banner-url"
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="/images/concert-800.webp"
            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 font-mono text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
          />
          <p className="mt-1 text-xs text-muted">
            Self-hosted paths like <code className="font-mono">/images/concert-800.webp</code> are
            recommended under Encore&apos;s strict CSP.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-line-strong bg-paper px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:opacity-60"
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? 'Save changes' : 'Publish event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
