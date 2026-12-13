import { formatINR } from './format';
import type { Booking } from './types';

const encoder = new TextEncoder();

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function foldIcsLine(line: string, maxOctets = 75): string {
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > maxOctets && current.length > 0) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }

  if (current.length > 0) {
    parts.push(current);
  }

  return parts.join('\r\n');
}

function toIcsUtcStamp(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

export function buildBookingIcs(booking: Booking, stampIso = booking.bookedAt): string {
  const startMs = Date.parse(booking.event.startsAt);
  const endIso = new Date(startMs + 3 * 60 * 60 * 1000).toISOString();

  const description = [
    `Event Code: ${booking.event.eventCode}`,
    `Tickets: ${booking.tickets}`,
    `Total Paid: ${formatINR(booking.totalPrice)}`,
    `Status: ${booking.status.toUpperCase()}`,
    `Booking Ref: ${booking.id}`,
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Encore Box Office//Event Pass//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@encore.events`,
    `DTSTAMP:${toIcsUtcStamp(stampIso)}`,
    `DTSTART:${toIcsUtcStamp(booking.event.startsAt)}`,
    `DTEND:${toIcsUtcStamp(endIso)}`,
    `SUMMARY:${escapeIcsText(booking.event.name)}`,
    `LOCATION:${escapeIcsText(booking.event.venue)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `STATUS:${booking.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.map((line) => foldIcsLine(line)).join('\r\n')}\r\n`;
}

export function downloadBookingIcs(booking: Booking): void {
  const ics = buildBookingIcs(booking);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const slug = booking.event.eventCode.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  anchor.href = url;
  anchor.download = `encore-${slug}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
