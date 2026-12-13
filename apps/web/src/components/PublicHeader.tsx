import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { SkipLink } from './RouteMeta';
import { Wordmark } from './Wordmark';

const anchorLinks = [
  { href: '#categories', label: 'Categories' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#curated-picks', label: 'Upcoming showcase' },
];

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <SkipLink />
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
          <Wordmark to="/" />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Sections">
            {anchorLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-ink-soft transition hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-accent px-4 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink box-office-shadow"
            >
              Create account
            </Link>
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
            <nav className="flex flex-col gap-1" aria-label="Mobile public">
              {anchorLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-ink-soft hover:bg-surface-2 hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-base font-semibold text-surface"
              >
                Create account
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
