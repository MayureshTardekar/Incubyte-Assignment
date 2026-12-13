import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Event } from '../lib/types';
import { BookingDialog } from './BookingDialog';

const { bookEventMock, toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  bookEventMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    bookEvent: bookEventMock,
  };
});

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: toastErrorMock,
  },
}));

const sampleEvent: Event = {
  id: 'event-1',
  eventCode: 'ENC-001',
  name: 'Sunburn Arena',
  venue: 'Mahalaxmi Lawns, Mumbai',
  category: 'concert',
  startsAt: '2027-01-15T18:30:00.000Z',
  price: 1500,
  seatsAvailable: 3,
  imageUrl: null,
  soldOut: false,
  hasStarted: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

function renderDialog(event: Event | null = sampleEvent, onClose = vi.fn()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return {
    onClose,
    ...render(
      <QueryClientProvider client={client}>
        <BookingDialog event={event} onClose={onClose} />
      </QueryClientProvider>,
    ),
  };
}

describe('BookingDialog', () => {
  beforeEach(() => {
    bookEventMock.mockReset();
    toastSuccessMock.mockReset();
    toastErrorMock.mockReset();
  });

  it('updates the live total and caps stepper buttons at available seats', async () => {
    renderDialog();

    expect(screen.getByText('3 left')).toBeInTheDocument();
    expect(screen.getAllByText(/₹1,500/)).toHaveLength(2);

    const removeBtn = screen.getByRole('button', { name: /remove one ticket/i });
    const addBtn = screen.getByRole('button', { name: /add one ticket/i });
    expect(removeBtn).toBeDisabled();

    await userEvent.click(addBtn);
    expect(screen.getByLabelText('Tickets')).toHaveValue(2);
    expect(screen.getByText('₹3,000')).toBeInTheDocument();
    expect(removeBtn).toBeEnabled();

    await userEvent.click(addBtn);
    expect(screen.getByLabelText('Tickets')).toHaveValue(3);
    expect(screen.getByText('₹4,500')).toBeInTheDocument();
    expect(addBtn).toBeDisabled();
  });

  it('shows inline validation for excessive or invalid ticket counts', async () => {
    renderDialog();
    const input = screen.getByLabelText('Tickets');
    const submit = screen.getByRole('button', { name: /confirm booking/i });

    await userEvent.clear(input);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Enter a whole number of at least 1 ticket.',
    );
    expect(submit).toBeDisabled();

    await userEvent.type(input, '5');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Only 3 seats are available for this event.',
    );
    expect(submit).toBeDisabled();
    expect(bookEventMock).not.toHaveBeenCalled();
  });

  it('caps large venues at MAX_BOOKING_TICKETS (1000) cleanly', async () => {
    renderDialog({ ...sampleEvent, seatsAvailable: 1500 });
    expect(screen.getAllByText('MAX 1000').length).toBeGreaterThanOrEqual(1);

    const input = screen.getByLabelText('Tickets');
    await userEvent.clear(input);
    await userEvent.type(input, '1001');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You can book at most 1000 tickets in one order.',
    );
    expect(screen.getByRole('button', { name: /confirm booking/i })).toBeDisabled();
  });

  it('submits the booking, notifies the user, and closes the dialog', async () => {
    bookEventMock.mockResolvedValue({
      id: 'booking-1',
      tickets: 2,
      unitPrice: 1500,
      totalPrice: 3000,
      status: 'confirmed',
      bookedAt: '2026-12-12T12:00:00.000Z',
      cancelledAt: null,
      event: sampleEvent,
    });
    const { onClose } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: /add one ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => expect(bookEventMock).toHaveBeenCalledWith('event-1', 2));
    expect(toastSuccessMock).toHaveBeenCalledWith('2 tickets booked for Sunburn Arena.');
    expect(onClose).toHaveBeenCalled();
  });

  it('surfaces API booking failures without closing', async () => {
    bookEventMock.mockRejectedValue(new Error('Only 1 seat is available for this event.'));
    const { onClose } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() =>
      expect(toastErrorMock).toHaveBeenCalledWith('Only 1 seat is available for this event.'),
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Only 1 seat is available for this event.',
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
