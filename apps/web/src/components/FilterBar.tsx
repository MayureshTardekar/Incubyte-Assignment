import { useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { cn } from '../lib/cn';
import { pluralize } from '../lib/format';
import type { EventFilters } from '../lib/types';

const categories = ['concert', 'music', 'conference', 'comedy', 'sports', 'theatre'];

export function FilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
}: {
  filters: EventFilters;
  onChange: (patch: Partial<EventFilters>) => void;
  onReset: () => void;
  resultCount: number;
}) {
  const [expanded, setExpanded] = useState(false);

  const activeAdvancedCount = [
    filters.venue,
    filters.from,
    filters.to,
    filters.minPrice,
    filters.maxPrice,
  ].filter((value) => value !== undefined && value !== '').length;

  const hasAnyFilter = Boolean(filters.q || filters.category || activeAdvancedCount > 0);
  const selectedCategory = filters.category ?? '';

  return (
    <section
      aria-label="Filter events"
      className="rounded-2xl border border-line-strong bg-surface p-3.5 sm:p-4 box-office-shadow lg:sticky lg:top-[4.5rem] lg:z-20"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={filters.q ?? ''}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder="Search by event name, artist, venue or code..."
            aria-label="Search events"
            className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper pl-10 pr-4 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => onChange({ category: e.target.value })}
            className="min-h-[44px] flex-1 rounded-lg border border-line-strong bg-paper px-3.5 text-base capitalize text-ink focus:border-ink focus:bg-surface focus:outline-none sm:flex-none sm:text-sm"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition',
              expanded || activeAdvancedCount > 0
                ? 'border-ink bg-ink text-surface'
                : 'border-line-strong bg-paper text-ink hover:bg-surface-2',
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeAdvancedCount > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-surface">
                {activeAdvancedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3"
        aria-label="Category quick filters"
      >
        <button
          type="button"
          aria-pressed={selectedCategory === ''}
          onClick={() => onChange({ category: '' })}
          className={cn(
            'min-h-[36px] rounded-md border px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] transition',
            selectedCategory === ''
              ? 'border-ink bg-ink text-surface'
              : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink',
          )}
        >
          All shows
        </button>
        {categories.map((cat) => {
          const active = selectedCategory.toLowerCase() === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ category: active ? '' : cat })}
              className={cn(
                'min-h-[36px] rounded-md border px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] transition',
                active
                  ? 'border-ink bg-ink text-surface'
                  : 'border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="filter-venue"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              Venue
            </label>
            <input
              id="filter-venue"
              type="text"
              value={filters.venue ?? ''}
              onChange={(e) => onChange({ venue: e.target.value })}
              placeholder="Mumbai, Goa..."
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="filter-from"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              From
            </label>
            <input
              id="filter-from"
              type="date"
              value={filters.from ?? ''}
              onChange={(e) => onChange({ from: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="filter-to"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              To
            </label>
            <input
              id="filter-to"
              type="date"
              value={filters.to ?? ''}
              onChange={(e) => onChange({ to: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3 text-base text-ink focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              Min price (₹)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onChange({ minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="0"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              Max price (₹)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onChange({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="Any"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-5">
            <p className="font-mono text-xs text-muted">
              {resultCount} {pluralize(resultCount, 'event')} match
            </p>
            <button
              type="button"
              onClick={onReset}
              className={cn(
                'inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.14em] underline-offset-4 hover:underline',
                hasAnyFilter ? 'text-accent-ink' : 'text-muted hover:text-ink',
              )}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
