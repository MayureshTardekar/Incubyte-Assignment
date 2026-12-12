import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Wordmark } from '../components/Wordmark';

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <div className="text-center">
        <div className="mb-8 flex justify-center">
          <Wordmark />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-acid">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          This one is off stage.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-white/50">
          The page you were looking for does not exist, or the event has been retired.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-acid px-5 py-3 text-sm font-semibold text-ink transition hover:bg-white"
        >
          <Compass className="h-4 w-4" />
          Back to events
        </Link>
      </div>
    </main>
  );
}
