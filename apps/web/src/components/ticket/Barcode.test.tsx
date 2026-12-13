import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Barcode } from './Barcode';

describe('Barcode', () => {
  it('renders deterministic decorative bars for a seed and hides from assistive tech', () => {
    const first = render(<Barcode seed="bk-12345" />);
    const second = render(<Barcode seed="bk-12345" />);
    const other = render(<Barcode seed="bk-99999" />);

    const svg = first.container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(first.container.innerHTML).toBe(second.container.innerHTML);
    expect(first.container.innerHTML).not.toBe(other.container.innerHTML);
  });
});
