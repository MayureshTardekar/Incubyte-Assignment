import { Link } from 'react-router-dom';
import { Wordmark } from '../components/Wordmark';

export function LandingPage() {
  return (
    <div className="min-h-screen px-5 py-8 sm:px-8">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <Wordmark to="/" />
        <nav aria-label="Public" className="flex items-center gap-3">
          <Link to="/login" className="px-4 py-2 text-sm text-white/75 hover:text-white">
            Sign in
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-acid px-4 py-2 text-sm font-semibold text-ink hover:bg-white"
          >
            Create account
          </Link>
        </nav>
      </header>

      <main className="mx-auto mt-16 max-w-6xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Your seat at the best nights in town.
        </h1>
        <p className="mt-4 max-w-xl text-base text-white/60">
          Discover live gigs, comedy, theatre and conferences. Book in two taps. Keep the stub.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/login"
            className="rounded-full bg-acid px-6 py-3 text-sm font-semibold text-ink hover:bg-white"
          >
            Find your next night out
          </Link>
        </div>
      </main>
    </div>
  );
}
