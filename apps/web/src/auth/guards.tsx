import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { safeRedirect } from '../lib/routes';
import { useAuth } from './context';

function Splash() {
  return (
    <div
      className="grid min-h-screen place-items-center bg-paper"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-muted">
          Loading Encore
        </p>
      </div>
    </div>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Splash />;
  if (status === 'anonymous') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}

export function RequireAdmin() {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Splash />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }
  if (user.role !== 'ADMIN') return <Navigate to="/events" replace />;

  return <Outlet />;
}

export function RedirectIfAuthed() {
  const { status } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const stateFrom = (location.state as { from?: string } | null)?.from;
  const target = safeRedirect(searchParams.get('next') ?? stateFrom);

  if (status === 'loading') return <Splash />;
  if (status === 'authenticated') return <Navigate to={target} replace />;

  return <Outlet />;
}
