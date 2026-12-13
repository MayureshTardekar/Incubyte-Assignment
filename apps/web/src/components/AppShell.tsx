import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CalendarCheck, Compass, LogOut, Menu, Settings2, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useAuth } from '../auth/context';
import { SkipLink } from './RouteMeta';
import { Wordmark } from './Wordmark';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-ink text-surface'
      : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
  );

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SkipLink />
      <header className="sticky top-0 z-40 border-b border-line-strong bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-7">
            <Wordmark to="/events" />
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              <NavLink to="/events" end className={navLinkClass}>
                <Compass className="h-4 w-4" />
                Discover
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                <CalendarCheck className="h-4 w-4" />
                My bookings
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink to="/admin/events" className={navLinkClass}>
                  <Settings2 className="h-4 w-4" />
                  Manage events
                </NavLink>
              )}
            </nav>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right">
              <p className="text-sm font-medium text-ink">{user?.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Member'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-11 w-11 place-items-center rounded-lg border border-line-strong bg-surface text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-surface px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              <NavLink to="/events" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <Compass className="h-4 w-4" />
                Discover
              </NavLink>
              <NavLink
                to="/bookings"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                <CalendarCheck className="h-4 w-4" />
                My bookings
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin/events"
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings2 className="h-4 w-4" />
                  Manage events
                </NavLink>
              )}
            </nav>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
              <div>
                <p className="text-sm font-medium text-ink">{user?.name}</p>
                <p className="text-xs text-muted">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line-strong bg-paper px-4 py-2 text-sm font-medium text-ink"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      <footer className="border-t border-line-strong bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            <span className="font-display font-semibold tracking-[0.1em] text-ink">ENCORE</span> ·
            Find your next night out.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em]">
            Built test-first · React, Express &amp; PostgreSQL
          </p>
        </div>
      </footer>
    </div>
  );
}

export function AuthFooterLink({
  prompt,
  to,
  label,
}: {
  prompt: string;
  to: string;
  label: string;
}) {
  return (
    <p className="text-sm text-muted">
      {prompt}{' '}
      <Link
        to={to}
        className="inline-flex min-h-[44px] items-center font-semibold text-accent-ink underline-offset-4 hover:underline"
      >
        {label}
      </Link>
    </p>
  );
}
