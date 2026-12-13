import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Event } from '../lib/types';
import { AdminEventsPage } from './AdminEventsPage';

const { fetchAdminEventsMock, updateEventMock, deleteEventMock } = vi.hoisted(() => ({
  fetchAdminEventsMock: vi.fn(),
  updateEventMock: vi.fn(),
  deleteEventMock: vi.fn(),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    fetchAdminEvents: fetchAdminEventsMock,
    updateEvent: updateEventMock,
    deleteEvent: deleteEventMock,
  };
});

const sampleEvents: Event[] = [
  {
    id: 'ev-1',
    eventCode: 'JAZZ-01',
    name: 'Midnight Jazz Quartet',
    venue: 'Blue Frog, Mumbai',
    category: 'music',
    startsAt: '2027-06-15T14:00:00.000Z',
    price: 900,
    seatsAvailable: 40,
    imageUrl: null,
    soldOut: false,
    hasStarted: false,
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
];

function renderAdmin() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AdminEventsPage', () => {
  beforeEach(() => {
    fetchAdminEventsMock.mockReset();
    updateEventMock.mockReset();
    deleteEventMock.mockReset();
    fetchAdminEventsMock.mockResolvedValue(sampleEvents);
  });

  it('opens the edit drawer for a listing and displays honest cascade delete copy', async () => {
    renderAdmin();

    const row = (await screen.findByText('Midnight Jazz Quartet')).closest('article')!;
    await userEvent.click(within(row).getByRole('button', { name: /edit/i }));

    const editDialog = screen.getByRole('dialog');
    expect(within(editDialog).getByText(/edit jazz-01/i)).toBeInTheDocument();
    expect(within(editDialog).getByLabelText('Event name')).toHaveValue('Midnight Jazz Quartet');

    await userEvent.click(within(editDialog).getByRole('button', { name: 'Cancel' }));
    await userEvent.click(within(row).getByRole('button', { name: /delete/i }));

    const confirmDialog = screen.getByRole('dialog');
    expect(confirmDialog).toHaveTextContent(/all of its associated bookings/i);
    expect(confirmDialog).not.toHaveTextContent(/\d+ bookings/i);
    await waitFor(() => expect(deleteEventMock).not.toHaveBeenCalled());
  });
});
