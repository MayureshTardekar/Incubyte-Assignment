import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Event } from '../../lib/types';
import { EventFormDialog } from './EventFormDialog';

const { createEventMock, updateEventMock, toastSuccessMock } = vi.hoisted(() => ({
  createEventMock: vi.fn(),
  updateEventMock: vi.fn(),
  toastSuccessMock: vi.fn(),
}));

vi.mock('../../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/api')>();
  return {
    ...actual,
    createEvent: createEventMock,
    updateEvent: updateEventMock,
  };
});

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: vi.fn(),
  },
}));

function renderForm(event: Event | null = null) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const onClose = vi.fn();

  return {
    onClose,
    ...render(
      <QueryClientProvider client={client}>
        <EventFormDialog open event={event} onClose={onClose} />
      </QueryClientProvider>,
    ),
  };
}

describe('EventFormDialog', () => {
  beforeEach(() => {
    createEventMock.mockReset();
    updateEventMock.mockReset();
    toastSuccessMock.mockReset();
  });

  it('rejects unsafe custom banner URLs and submits valid optional imageUrl', async () => {
    createEventMock.mockResolvedValue({
      id: 'e-1',
      eventCode: 'ENC-99',
      name: 'Indie Night',
      venue: 'Mumbai',
      category: 'concert',
      startsAt: '2027-04-20T19:30:00.000Z',
      price: 900,
      seatsAvailable: 100,
      imageUrl: 'https://cdn.example.com/indie.jpg',
      soldOut: false,
      hasStarted: false,
      createdAt: '2026-12-12T12:00:00.000Z',
      updatedAt: '2026-12-12T12:00:00.000Z',
    });
    const { onClose } = renderForm();

    await userEvent.type(screen.getByLabelText('Event code'), 'ENC-99');
    await userEvent.type(screen.getByLabelText('Event name'), 'Indie Night');
    await userEvent.type(screen.getByLabelText('Venue'), 'Mumbai');
    await userEvent.type(screen.getByLabelText('Starts at'), '2027-04-20T19:30');
    await userEvent.type(screen.getByLabelText('Ticket price (₹)'), '900');

    const bannerInput = screen.getByLabelText(/banner image url/i);
    await userEvent.type(bannerInput, 'javascript:alert(1)');
    await userEvent.click(screen.getByRole('button', { name: /publish event/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/valid http\(s\) banner url/i);
    expect(createEventMock).not.toHaveBeenCalled();

    await userEvent.clear(bannerInput);
    await userEvent.type(bannerInput, 'https://cdn.example.com/indie.jpg');
    await userEvent.click(screen.getByRole('button', { name: /publish event/i }));

    await waitFor(() =>
      expect(createEventMock).toHaveBeenCalledWith(
        expect.objectContaining({
          eventCode: 'ENC-99',
          imageUrl: 'https://cdn.example.com/indie.jpg',
        }),
      ),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('prefills existing event values in edit mode, omits seats input, and calls updateEvent', async () => {
    const existing: Event = {
      id: 'e-edit',
      eventCode: 'JAZZ-01',
      name: 'Midnight Jazz',
      venue: 'Blue Frog, Mumbai',
      category: 'music',
      startsAt: '2027-06-15T14:00:00.000Z',
      price: 899,
      seatsAvailable: 60,
      imageUrl: null,
      soldOut: false,
      hasStarted: false,
      createdAt: '2026-12-12T10:00:00.000Z',
      updatedAt: '2026-12-12T10:00:00.000Z',
    };
    updateEventMock.mockResolvedValue({ ...existing, name: 'Midnight Jazz Deluxe', price: 999 });

    const { onClose } = renderForm(existing);

    expect(screen.getByLabelText('Event code')).toHaveValue('JAZZ-01');
    expect(screen.queryByLabelText('Seats available')).toBeNull();

    const nameInput = screen.getByLabelText('Event name');
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Midnight Jazz Deluxe');

    const priceInput = screen.getByLabelText('Ticket price (₹)');
    await userEvent.clear(priceInput);
    await userEvent.type(priceInput, '999');

    await userEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(updateEventMock).toHaveBeenCalledWith(
        'e-edit',
        expect.objectContaining({
          eventCode: 'JAZZ-01',
          name: 'Midnight Jazz Deluxe',
          price: 999,
        }),
      ),
    );
    expect(onClose).toHaveBeenCalled();
  });
});
