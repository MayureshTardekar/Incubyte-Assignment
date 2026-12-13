import { Link } from 'react-router-dom';
import { Wordmark } from '../Wordmark';

export function PublicFooter() {
  return (
    <footer className="border-t border-line-strong bg-surface">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Wordmark to="/" />
          <p className="mt-2 text-sm text-muted">
            Find your next night out across Mumbai &amp; Goa.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-paper px-4 py-3 text-xs text-ink-soft">
          <p className="font-mono uppercase tracking-[0.16em] text-muted">Demo accounts</p>
          <p className="mt-1 font-mono">
            Member: <span className="font-medium text-ink">demo@encore.dev</span> / Demo@1234
          </p>
          <p className="mt-0.5 font-mono">
            Admin: <span className="font-medium text-ink">admin@encore.dev</span> / Admin@1234
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            to="/login"
            className="inline-flex min-h-[44px] items-center font-medium text-ink hover:text-accent-ink"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="inline-flex min-h-[44px] items-center font-medium text-accent-ink underline-offset-4 hover:underline"
          >
            Create account
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            Built test-first · React, Express &amp; Postgres
          </span>
        </div>
      </div>
    </footer>
  );
}
