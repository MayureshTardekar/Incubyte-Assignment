import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../auth/context';
import { EventsPage } from './EventsPage';

const { fetchEventsMock } = vi.hoisted(() => ({
  fetchEventsMock: vi.fn(),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    fetchEvents: fetchEventsMock,
  };
});

function renderEventsPage(initialEntry = '/') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: { id: 'u-1', name: 'Demo User', email: 'demo@encore.dev', role: 'USER' },
          status: 'authenticated',
          login: vi.fn(),
          register: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <MemoryRouter initialEntries={[initialEntry]}>
          <EventsPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('EventsPage', () => {
  beforeEach(() => {
    fetchEventsMock.mockReset();
  });

  it('shows placeholder stats while loading and shows filter-specific empty state for non-q filters', async () => {
    fetchEventsMock.mockResolvedValue([]);
    renderEventsPage('/events?category=music');

    expect(screen.getAllByText('—')).toHaveLength(3);

    expect(await screen.findByText('No events match those filters')).toBeInTheDocument();
    expect(screen.getByText('Filtered events')).toBeInTheDocument();

    const clearBtn = screen.getByRole('button', { name: /clear filters/i });
    await userEvent.click(clearBtn);

    await waitFor(() =>
      expect(screen.getByText('No upcoming events yet')).toBeInTheDocument(),
    );
  });

  it('ignores unknown category slugs instead of forwarding them to the API', async () => {
    fetchEventsMock.mockResolvedValue([]);
    renderEventsPage('/events?category=opera');

    await waitFor(() => expect(fetchEventsMock).toHaveBeenCalledWith({}));
  });
});
