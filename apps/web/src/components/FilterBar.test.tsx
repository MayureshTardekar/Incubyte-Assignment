import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventFilters } from '../lib/types';
import { FilterBar } from './FilterBar';

function Harness({
  onChange,
  onReset,
}: {
  onChange: (patch: Partial<EventFilters>) => void;
  onReset?: () => void;
}) {
  const [filters, setFilters] = useState<EventFilters>({});

  return (
    <FilterBar
      filters={filters}
      onChange={(patch) => {
        setFilters((current) => ({ ...current, ...patch }));
        onChange(patch);
      }}
      onReset={() => {
        setFilters({});
        onReset?.();
      }}
      resultCount={2}
    />
  );
}

describe('FilterBar', () => {
  it('emits search and category changes', async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    await userEvent.type(screen.getByLabelText('Search events'), 'jazz');
    expect(onChange).toHaveBeenLastCalledWith({ q: 'jazz' });
    expect(screen.getByLabelText('Search events')).toHaveValue('jazz');

    await userEvent.selectOptions(screen.getByLabelText('Filter by category'), 'comedy');
    expect(onChange).toHaveBeenLastCalledWith({ category: 'comedy' });
  });

  it('reveals advanced filters and resets them', async () => {
    const onReset = vi.fn();
    render(<Harness onChange={vi.fn()} onReset={onReset} />);

    expect(screen.queryByLabelText('Venue')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /filters/i }));

    expect(screen.getByLabelText('Venue')).toBeInTheDocument();
    expect(screen.getByLabelText('Min price (₹)')).toBeInTheDocument();
    expect(screen.getByText('2 events match')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onReset).toHaveBeenCalled();
  });
});
