import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from './components/AppShell';
import { AuthProvider } from './auth/AuthProvider';
import { RedirectIfAuthed, RequireAdmin, RequireAuth } from './auth/guards';
import { EventsPage } from './pages/EventsPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';

const AdminEventsPage = lazy(() =>
  import('./pages/AdminEventsPage').then((module) => ({ default: module.AdminEventsPage })),
);

function RouteLoader() {
  return (
    <div className="grid min-h-[40vh] place-items-center" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-acid" />
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route element={<RedirectIfAuthed />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route path="events" element={<EventsPage />} />
                <Route path="bookings" element={<MyBookingsPage />} />
              </Route>
            </Route>

            <Route element={<RequireAdmin />}>
              <Route element={<AppShell />}>
                <Route
                  path="admin/events"
                  element={
                    <Suspense fallback={<RouteLoader />}>
                      <AdminEventsPage />
                    </Suspense>
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>

          <Toaster
            theme="dark"
            position="bottom-center"
            closeButton
            toastOptions={{
              style: {
                background: '#101017',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#f7f7f2',
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
