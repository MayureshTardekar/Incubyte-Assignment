import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CalendarCheck, Compass, LogOut, Menu, Settings2, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useAuth } from '../auth/context';
import { Wordmark } from './Wordmark';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors',
    isActive
      ? 'bg-white/10 text-white'
      : 'text-white/55 hover:bg-white/5 hover:text-white',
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
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-ink/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-8">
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
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Member'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/65 transition hover:border-white/25 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/8 bg-ink px-5 pb-5 pt-3 md:hidden">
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
            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-4">
              <div>
                <p className="text-sm text-white">{user?.name}</p>
                <p className="text-xs text-white/40">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/65"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-white/8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-white/40 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            <span className="font-display tracking-[0.18em] text-white/60">ENCORE</span> · Find
            your next night out.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]">
            Built test-first · Incubyte assessment
          </p>
        </div>
      </footer>
    </div>
  );
}

export function AuthFooterLink({ prompt, to, label }: { prompt: string; to: string; label: string }) {
  return (
    <p className="text-sm text-white/45">
      {prompt}{' '}
      <Link to={to} className="font-medium text-acid underline-offset-4 hover:underline">
        {label}
      </Link>
    </p>
  );
}
