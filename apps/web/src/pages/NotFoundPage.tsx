import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../auth/context';
import { RouteMeta } from '../components/RouteMeta';
import { Stamp } from '../components/ticket/Stamp';
import { TicketStub } from '../components/ticket/TicketStub';

export function NotFoundPage() {
  const { status } = useAuth();
  const homePath = status === 'authenticated' ? '/events' : '/';
  const homeLabel = status === 'authenticated' ? 'Back to events' : 'Back to box office';

  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5 py-16 text-ink">
      <RouteMeta title="Page not found · Encore" />
      <TicketStub serial="STUB · 404" rightLabel="OFF THE BILL" className="w-full max-w-md">
        <div className="p-7 text-center">
          <Stamp label="Void" variant="accent" />
          <h1
            data-route-heading="true"
            tabIndex={-1}
            className="mt-5 font-display text-3xl font-semibold text-ink focus:outline-none"
          >
            This curtain is drawn
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The page you requested could not be found at the Encore box office.
          </p>
          <div className="ticket-perforation my-6" />
          <Link
            to={homePath}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-surface transition hover:bg-accent-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            {homeLabel}
          </Link>
        </div>
      </TicketStub>
    </div>
  );
}
