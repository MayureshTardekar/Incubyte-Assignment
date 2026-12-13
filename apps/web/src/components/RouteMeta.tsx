import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:border focus:border-ink focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:box-office-shadow"
    >
      Skip to content
    </a>
  );
}

export function RouteMeta({ title }: { title: string }) {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    const target =
      document.querySelector<HTMLElement>('[data-route-heading="true"]') ??
      document.getElementById('main-content');
    target?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <span role="status" aria-live="polite" className="sr-only">
      {title}
    </span>
  );
}
