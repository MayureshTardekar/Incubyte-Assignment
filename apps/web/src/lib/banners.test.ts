import type { SyntheticEvent } from 'react';
import { describe, expect, it } from 'vitest';
import {
  FALLBACK_BANNER,
  fallbackBannerOnError,
  getCategoryBanner,
  getEventBanner,
} from './banners';

describe('banner helpers', () => {
  it('resolves category artwork case-insensitively with a safe fallback', () => {
    expect(getCategoryBanner('Music')).toBe('/banners/music.jpg');
    expect(getCategoryBanner('SPORTS')).toBe('/banners/sports.jpg');
    expect(getCategoryBanner('workshop')).toBe(FALLBACK_BANNER);
  });

  it('prefers custom imageUrl when present and trims whitespace', () => {
    expect(
      getEventBanner({ category: 'comedy', imageUrl: '  https://cdn.example.com/a.jpg  ' }),
    ).toBe('https://cdn.example.com/a.jpg');
    expect(getEventBanner({ category: 'comedy', imageUrl: '   ' })).toBe('/banners/comedy.jpg');
    expect(getEventBanner({ category: 'theatre', imageUrl: null })).toBe('/banners/theatre.jpg');
  });

  it('swaps broken images to the category fallback once', () => {
    const img = document.createElement('img');
    img.src = 'https://broken.example.com/missing.jpg';
    const handler = fallbackBannerOnError('theatre');

    handler({ currentTarget: img } as unknown as SyntheticEvent<HTMLImageElement>);
    expect(img.getAttribute('src')).toBe('/banners/theatre.jpg');
    expect(img.dataset.fallbackApplied).toBe('true');

    img.src = '/banners/other.jpg';
    handler({ currentTarget: img } as unknown as SyntheticEvent<HTMLImageElement>);
    expect(img.getAttribute('src')).toBe('/banners/other.jpg');
  });
});
