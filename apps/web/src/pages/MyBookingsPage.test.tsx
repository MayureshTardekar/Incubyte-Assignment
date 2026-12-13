import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Booking } from '../lib/types';
import { MyBookingsPage } from './MyBookingsPage';

const { fetchMyBookingsMock, cancelBookingMock, toastSuccessMock } = vi.hoisted(() => ({
  fetchMyBookingsMock: vi.fn(),
  cancelBookingMock: vi.fn(),
  toastSuccessMock: vi.fn(),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    fetchMyBookings: fetchMyBookingsMock,
    cancelBooking: cancelBookingMock,
  };
});

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: vi.fn(),
  },
}));

const sampleBookings: Booking[] = [
  {
    id: 'b-upcoming',
    tickets: 2,
    unitPrice: 1000,
    totalPrice: 2000,
    status: 'confirmed',
    bookedAt: '2026-12-12T10:00:00.000Z',
    cancelledAt: null,
    event: {
      id: 'e-1',
      eventCode: 'JAZZ-01',
      name: 'Midnight Jazz Quartet',
      venue: 'Blue Frog, Mumbai',
      category: 'music',
      startsAt: '2030-06-15T19:30:00.000Z',
      price: 1000,
      seatsAvailable: 10,
      imageUrl: null,
    },
  },
  {
    id: 'b-started',
    tickets: 1,
    unitPrice: 500,
    totalPrice: 500,
    status: 'confirmed',
    bookedAt: '2025-01-01T10:00:00.000Z',
    cancelledAt: null,
    event: {
      id: 'e-2',
      eventCode: 'PAST-01',
      name: 'Opening Night',
      venue: 'NCPA, Mumbai',
      category: 'theatre',
      startsAt: '2025-02-01T18:00:00.000Z',
      price: 500,
      seatsAvailable: 4,
      imageUrl: null,
    },
  },
  {
    id: 'b-cancelled',
    tickets: 3,
    unitPrice: 700,
    totalPrice: 2100,
    status: 'cancelled',
    bookedAt: '2026-12-10T10:00:00.000Z',
    cancelledAt: '2026-12-11T09:00:00.000Z',
    event: {
      id: 'e-3',
      eventCode: 'CONF-01',
      name: 'React India',
      venue: 'Grand Hyatt, Goa',
      category: 'conference',
      startsAt: '2030-07-01T09:00:00.000Z',
      price: 700,
      seatsAvailable: 50,
      imageUrl: null,
    },
  },
];

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('MyBookingsPage', () => {
  beforeEach(() => {
    fetchMyBookingsMock.mockReset();
    cancelBookingMock.mockReset();
    toastSuccessMock.mockReset();
    fetchMyBookingsMock.mockResolvedValue(sampleBookings);
  });

  it('shows cancel only for upcoming confirmed bookings and filters tabs', async () => {
    renderPage();

    const upcomingCard = (await screen.findByText('Midnight Jazz Quartet')).closest('article')!;
    const startedCard = screen.getByText('Opening Night').closest('article')!;
    const cancelledCard = screen.getByText('React India').closest('article')!;

    expect(within(upcomingCard).getByRole('button', { name: /cancel booking/i })).toBeEnabled();
    expect(within(startedCard).queryByRole('button', { name: /cancel booking/i })).toBeNull();
    expect(within(startedCard).getByText('Event has started')).toBeInTheDocument();
    expect(within(cancelledCard).queryByRole('button', { name: /cancel booking/i })).toBeNull();

    const cancelledFilter = screen.getByRole('button', { name: /^cancelled$/i });
    expect(cancelledFilter).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(cancelledFilter);
    expect(cancelledFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Midnight Jazz Quartet')).not.toBeInTheDocument();
    expect(screen.getByText('React India')).toBeInTheDocument();
    expect(screen.getByText(/Cancelled .*Dec, 2026/i)).toBeInTheDocument();
  });

  it('confirms cancellation and calls the cancel endpoint', async () => {
    cancelBookingMock.mockResolvedValue({
      ...sampleBookings[0],
      status: 'cancelled',
      cancelledAt: '2026-12-12T12:00:00.000Z',
    });
    renderPage();

    const upcomingCard = (await screen.findByText('Midnight Jazz Quartet')).closest('article')!;
    await userEvent.click(within(upcomingCard).getByRole('button', { name: /cancel booking/i }));

    const dialog = screen.getByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));

    await waitFor(() => expect(cancelBookingMock).toHaveBeenCalledWith('b-upcoming'));
    expect(toastSuccessMock).toHaveBeenCalledWith(
      'Booking cancelled. Your seats are back on sale.',
    );
  });

  it('exports an RFC-5545 calendar file when clicking Add to calendar', async () => {
    const createObjectURL = vi.fn(() => 'blob:mock-ics');
    const revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true });

    renderPage();

    const upcomingCard = (await screen.findByText('Midnight Jazz Quartet')).closest('article')!;
    await userEvent.click(within(upcomingCard).getByRole('button', { name: /add to calendar/i }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-ics');
    clickSpy.mockRestore();
  });
});
