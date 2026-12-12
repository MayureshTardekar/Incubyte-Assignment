import { describe, expect, it } from 'vitest';
import {
  dayLabel,
  formatPrice,
  isBookable,
  monthLabel,
  pluralize,
  toDateTimeLocal,
} from './format';

describe('format helpers', () => {
  it('formats rupees with and without decimals', () => {
    expect(formatPrice(1499.5)).toBe('₹1,499.50');
    expect(formatPrice(2000)).toBe('₹2,000');
  });

  it('derives the card date parts in local time', () => {
    const iso = new Date(2027, 0, 15, 19, 30).toISOString();
    expect(monthLabel(iso)).toBe('JAN');
    expect(dayLabel(iso)).toBe('15');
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
