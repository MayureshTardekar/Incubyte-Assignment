import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './context';

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-acid" />
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">Loading Encore</p>
      </div>
    </div>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Splash />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RequireAdmin() {
  const { user, status } = useAuth();

  if (status === 'loading') return <Splash />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;

  return <Outlet />;
}

export function RedirectIfAuthed() {
  const { status } = useAuth();

  if (status === 'loading') return <Splash />;
  if (status === 'authenticated') return <Navigate to="/" replace />;

  return <Outlet />;
}
