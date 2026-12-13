import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from './EventCard';
import type { Event } from '../lib/types';

const event: Event = {
  id: 'event-1',
  eventCode: 'ENC-001',
  name: 'Sunburn Arena',
  venue: 'Mahalaxmi Lawns, Mumbai',
  category: 'concert',
  startsAt: '2027-01-15T18:30:00.000Z',
  price: 1499.5,
  seatsAvailable: 12,
  imageUrl: null,
  soldOut: false,
  hasStarted: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('EventCard', () => {
  it('shows the event details and books available seats', async () => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);

    expect(screen.getByRole('heading', { name: 'Sunburn Arena' })).toBeInTheDocument();
    expect(screen.getByText('Mahalaxmi Lawns, Mumbai')).toBeInTheDocument();
    expect(screen.getByText('12 seats left')).toBeInTheDocument();
    expect(screen.getByText('₹1,499.50')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Book tickets' }));
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking for sold-out events', () => {
    render(
      <EventCard event={{ ...event, soldOut: true, seatsAvailable: 0 }} onBook={vi.fn()} />,
    );

    const button = screen.getByRole('button', { name: 'Sold out' });
    expect(button).toBeDisabled();
    expect(screen.getByText('No seats left')).toBeInTheDocument();
  });

  it('disables booking once the event has started', () => {
    render(<EventCard event={{ ...event, hasStarted: true }} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Already started' })).toBeDisabled();
  });

  it('uses custom banner artwork when set and falls back to category artwork', () => {
    const { container, rerender } = render(<EventCard event={event} onBook={vi.fn()} />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/images/concert-800.webp');

    rerender(
      <EventCard
        event={{ ...event, imageUrl: 'https://cdn.example.com/custom.jpg' }}
        onBook={vi.fn()}
      />,
    );
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://cdn.example.com/custom.jpg',
    );
  });
});
