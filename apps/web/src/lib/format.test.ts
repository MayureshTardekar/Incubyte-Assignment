import { describe, expect, it } from 'vitest';
import {
  dayLabel,
  formatDateTime,
  formatINR,
  formatPrice,
  formatTime,
  isBookable,
  monthLabel,
  pluralize,
  toDateTimeLocal,
} from './format';

describe('format helpers', () => {
  it('formats rupees via formatINR and formatPrice alias without double-dividing', () => {
    expect(formatINR(1499.5)).toBe('₹1,499.50');
    expect(formatINR(2000)).toBe('₹2,000');
    expect(formatPrice(2499)).toBe('₹2,499');
  });

  it('pins card dates and times to Asia/Kolkata with explicit IST label', () => {
    const iso = '2027-01-15T14:00:00.000Z'; // 19:30 IST on 15 Jan 2027
    expect(monthLabel(iso)).toBe('JAN');
    expect(dayLabel(iso)).toBe('15');
    expect(formatTime(iso)).toMatch(/7:30\s*pm IST$/i);
    expect(formatDateTime(iso)).toMatch(/15 Jan,?\s*2027 · 7:30\s*pm IST$/i);
  });

  it('round-trips an ISO timestamp into a datetime-local value', () => {
    const iso = new Date(2027, 0, 15, 19, 30).toISOString();
    expect(toDateTimeLocal(iso)).toBe('2027-01-15T19:30');
  });

  it('marks only future events with seats as bookable', () => {
    expect(isBookable({ soldOut: false, hasStarted: false, seatsAvailable: 3 })).toBe(true);
    expect(isBookable({ soldOut: true, hasStarted: false, seatsAvailable: 0 })).toBe(false);
    expect(isBookable({ soldOut: false, hasStarted: true, seatsAvailable: 3 })).toBe(false);
    expect(isBookable({ soldOut: false, hasStarted: false, seatsAvailable: 0 })).toBe(false);
  });

  it('pluralises labels', () => {
    expect(pluralize(1, 'ticket')).toBe('ticket');
    expect(pluralize(2, 'ticket')).toBe('tickets');
    expect(pluralize(2, 'seat', 'seats')).toBe('seats');
  });
});
