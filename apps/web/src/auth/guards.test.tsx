import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthStatus } from './context';
import type { User } from '../lib/types';
import { RedirectIfAuthed, RequireAdmin, RequireAuth } from './guards';

const { authState } = vi.hoisted(() => ({
  authState: {
    user: null as User | null,
    status: 'anonymous' as AuthStatus,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('./context', () => ({
  useAuth: () => authState,
}));

function LoginProbe() {
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '';
  return <div>Login page {from}</div>;
}

function renderRoutes(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<RedirectIfAuthed />}>
          <Route path="/" element={<div>Public landing</div>} />
          <Route path="/login" element={<LoginProbe />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/events" element={<div>Dashboard</div>} />
          <Route path="/bookings" element={<div>Bookings</div>} />
        </Route>
        <Route element={<RequireAdmin />}>
          <Route path="/admin/events" element={<div>Admin control room</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('route guards', () => {
  beforeEach(() => {
    authState.user = null;
    authState.status = 'anonymous';
  });

  it('shows a loading splash while hydrating session state', () => {
    authState.status = 'loading';
    renderRoutes('/');

    expect(screen.getByRole('status')).toHaveTextContent('Loading Encore');
  });

  it('allows anonymous visitors on / and redirects /events and /bookings to /login', () => {
    renderRoutes('/');
    expect(screen.getByText('Public landing')).toBeInTheDocument();
    cleanup();

    renderRoutes('/bookings');
    expect(screen.getByText('Login page /bookings')).toBeInTheDocument();
  });

  it('blocks non-admin users from admin routes and allows admins', () => {
    authState.status = 'authenticated';
    authState.user = { id: 'u1', name: 'Member', email: 'u@example.com', role: 'USER' };
    renderRoutes('/admin/events');
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    cleanup();

    authState.user = { id: 'a1', name: 'Admin', email: 'a@example.com', role: 'ADMIN' };
    renderRoutes('/admin/events');
    expect(screen.getByText('Admin control room')).toBeInTheDocument();
  });

  it('redirects already-authenticated users from / and /login to /events or safe ?next', () => {
    authState.status = 'authenticated';
    authState.user = { id: 'u1', name: 'Member', email: 'u@example.com', role: 'USER' };
    renderRoutes('/');
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    cleanup();

    renderRoutes('/login');
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    cleanup();

    renderRoutes('/login?next=%2Fbookings');
    expect(screen.getByText('Bookings')).toBeInTheDocument();
  });
});
