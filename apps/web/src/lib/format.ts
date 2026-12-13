export const DISPLAY_TIME_ZONE = 'Asia/Kolkata';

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

/**
 * Format an amount already converted to rupees by the Encore REST API.
 */
export function formatINR(rupees: number): string {
  return Number.isInteger(rupees) ? inrWhole.format(rupees) : inr.format(rupees);
}

export const formatPrice = formatINR;

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: DISPLAY_TIME_ZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function formatTime(iso: string): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: DISPLAY_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
  return `${formatted} IST`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

export function monthLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: DISPLAY_TIME_ZONE,
    month: 'short',
  })
    .format(new Date(iso))
    .toUpperCase();
}

export function dayLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: DISPLAY_TIME_ZONE,
    day: '2-digit',
  }).format(new Date(iso));
}

export function weekdayLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: DISPLAY_TIME_ZONE,
    weekday: 'short',
  }).format(new Date(iso));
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
