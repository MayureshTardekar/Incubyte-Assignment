import { useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '../lib/cn';
import type { EventFilters } from '../lib/types';

const categories = ['concert', 'music', 'conference', 'comedy', 'sports', 'theatre'];

interface FilterBarProps {
  filters: EventFilters;
  onChange: (patch: Partial<EventFilters>) => void;
  onReset: () => void;
  resultCount?: number;
}

export function FilterBar({ filters, onChange, onReset, resultCount }: FilterBarProps) {
  const advancedActive = Boolean(
    filters.venue ||
      filters.from ||
      filters.to ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined,
  );
  const [expanded, setExpanded] = useState(advancedActive);

  return (
    <div className="rounded-3xl border border-white/10 bg-panel/60 p-3 backdrop-blur">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            type="search"
            value={filters.q ?? ''}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder="Search events, venues, or categories…"
            aria-label="Search events"
            className="h-12 w-full rounded-2xl border border-transparent bg-ink/60 pl-11 pr-11 text-sm text-white placeholder:text-white/30 focus:border-acid/50 focus:outline-none"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => onChange({ q: '' })}
              className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-white/40 hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filters.category ?? ''}
            onChange={(event) => onChange({ category: event.target.value })}
            aria-label="Filter by category"
            className="h-12 flex-1 rounded-2xl border border-white/10 bg-ink/60 px-4 text-sm text-white focus:border-acid/50 focus:outline-none lg:w-40 lg:flex-none"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category} className="capitalize">
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className={cn(
              'inline-flex h-12 items-center gap-2 rounded-2xl border px-4 text-sm transition',
              expanded || advancedActive
                ? 'border-acid/40 bg-acid/10 text-acid'
                : 'border-white/10 bg-ink/60 text-white/65 hover:text-white',
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
            {advancedActive && <span className="h-1.5 w-1.5 rounded-full bg-acid" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 rounded-2xl border border-white/8 bg-ink/40 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs text-white/45">
            Venue
            <input
              type="text"
              value={filters.venue ?? ''}
              onChange={(event) => onChange({ venue: event.target.value })}
              placeholder="e.g. Mumbai"
              className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            From
            <input
              type="date"
              value={filters.from ?? ''}
              onChange={(event) => onChange({ from: event.target.value })}
              className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            To
            <input
              type="date"
              value={filters.to ?? ''}
              onChange={(event) => onChange({ to: event.target.value })}
              className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            Min price (₹)
            <input
              type="number"
              min={0}
              value={filters.minPrice ?? ''}
              onChange={(event) =>
                onChange({ minPrice: event.target.value ? Number(event.target.value) : undefined })
              }
              placeholder="0"
              className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>
          <label className="text-xs text-white/45">
            Max price (₹)
            <input
              type="number"
              min={0}
              value={filters.maxPrice ?? ''}
              onChange={(event) =>
                onChange({ maxPrice: event.target.value ? Number(event.target.value) : undefined })
              }
              placeholder="Any"
              className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-ink px-3 text-sm text-white placeholder:text-white/25 focus:border-acid/50 focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-5">
            <p className="text-xs text-white/35">
              {resultCount === undefined
                ? 'Refine the list'
                : `${resultCount} ${resultCount === 1 ? 'event' : 'events'} match`}
            </p>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/55 transition hover:border-white/25 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
