import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const onClose = vi.fn();

  return {
    onClose,
    ...render(
      <QueryClientProvider client={client}>
        <EventFormDialog open event={null} onClose={onClose} />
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
});
