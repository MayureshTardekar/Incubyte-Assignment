import { describe, expect, it } from 'vitest';
import { buildBookingIcs, escapeIcsText, foldIcsLine } from './calendar';
import type { Booking } from './types';

describe('calendar ICS generator', () => {
  it('escapes commas, semicolons, backslashes, and newlines per RFC 5545', () => {
    expect(escapeIcsText('Series A, B; Growth \\ Scale\nLine 2')).toBe(
      'Series A\\, B\\; Growth \\\\ Scale\\nLine 2',
    );
  });

  it('folds lines to at most 75 UTF-8 octets without breaking multi-byte characters', () => {
    const raw = `SUMMARY:${'₹1,250 · '.repeat(16)}Mumbai`;
    const folded = foldIcsLine(raw);
    const encoder = new TextEncoder();
    for (const line of folded.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    const lines = folded.split('\r\n');
    expect(lines.length).toBeGreaterThan(1);
    expect(lines[1].startsWith(' ')).toBe(true);
  });

  it('emits valid CRLF ICS with stable booking UID and METHOD:PUBLISH', () => {
    const booking: Booking = {
      id: 'bk-9876543210',
      tickets: 2,
      unitPrice: 1200,
      totalPrice: 2400,
      status: 'confirmed',
      bookedAt: '2026-12-13T10:00:00.000Z',
      cancelledAt: null,
      event: {
        id: 'ev-1',
        eventCode: 'FOUNDERS-01',
        name: 'Founders Fireside: Series A, B; Exit',
        venue: 'Jio World Convention Centre, BKC, Mumbai',
        category: 'conference',
        startsAt: '2027-02-10T14:00:00.000Z',
        price: 1200,
        seatsAvailable: 40,
        imageUrl: null,
      },
    };

    const ics = buildBookingIcs(booking);
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toContain('\n');
    expect(ics).toContain('METHOD:PUBLISH\r\n');
    expect(ics).toContain('UID:bk-9876543210@encore.events\r\n');
    expect(ics).toContain('STATUS:CONFIRMED\r\n');
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain('SUMMARY:Founders Fireside: Series A\\, B\\; Exit');
    expect(unfolded).toContain('LOCATION:Jio World Convention Centre\\, BKC\\, Mumbai');
  });
});
