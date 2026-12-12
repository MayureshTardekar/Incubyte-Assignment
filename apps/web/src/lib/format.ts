const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return Number.isInteger(value) ? inrWhole.format(value) : inr.format(value);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

export function monthLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { month: 'short' })
    .format(new Date(iso))
    .toUpperCase();
}

export function dayLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(new Date(iso));
}

export function weekdayLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(new Date(iso));
}

export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function isBookable(event: {
  soldOut: boolean;
  hasStarted: boolean;
  seatsAvailable: number;
}): boolean {
  return !event.soldOut && !event.hasStarted && event.seatsAvailable > 0;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}
