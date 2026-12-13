import type { SyntheticEvent } from 'react';
import { describe, expect, it } from 'vitest';
import {
  FALLBACK_BANNER,
  POSTER_ASSETS,
  fallbackBannerOnError,
  getCategoryBanner,
  getEventBanner,
  resolveEventBanner,
} from './banners';

describe('banner helpers', () => {
  it('resolves category artwork case-insensitively with a safe fallback', () => {
    expect(getCategoryBanner('Music')).toBe('/images/music-800.webp');
    expect(getCategoryBanner('SPORTS')).toBe('/images/sports-800.webp');
    expect(getCategoryBanner('workshop')).toBe(FALLBACK_BANNER);
  });

  it('follows imageUrl -> eventCode -> category -> generic precedence cleanly', () => {
    // 1. Custom imageUrl overrides eventCode & category
    expect(
      getEventBanner({
        imageUrl: '  /images/theatre-800.webp  ',
        eventCode: 'SUNSET-04',
        category: 'music',
      }),
    ).toBe('/images/theatre-800.webp');

    // 2. Empty imageUrl falls through to distinct eventCode poster
    const sunset = resolveEventBanner({
      imageUrl: '   ',
      eventCode: 'sunset-04',
      category: 'music',
    });
    expect(sunset.customSrc).toBeNull();
    expect(sunset.asset).toEqual(POSTER_ASSETS.sunset);
    expect(sunset.objectPosition).toBe('50% 58%');

    const founders = resolveEventBanner({
      imageUrl: null,
      eventCode: 'FOUNDERS-01',
      category: 'conference',
    });
    expect(founders.asset).toEqual(POSTER_ASSETS.founders);

    // 3. Unknown eventCode falls back to category poster with tuned focal point
    const unknownMusic = resolveEventBanner({
      imageUrl: null,
      eventCode: 'CUSTOM-99',
      category: 'music',
    });
    expect(unknownMusic.asset).toEqual(POSTER_ASSETS.music);
    expect(unknownMusic.objectPosition).toBe('36% 24%');

    // 4. Unknown eventCode + unknown category falls back to generic poster
    expect(
      getEventBanner({ imageUrl: null, eventCode: 'CUSTOM-99', category: 'workshop' }),
    ).toBe(FALLBACK_BANNER);
  });

  it('swaps broken images to the fallback artwork once', () => {
    const img = document.createElement('img');
    img.src = '/images/broken-custom.jpg';
    const handler = fallbackBannerOnError('theatre');

    handler({ currentTarget: img } as unknown as SyntheticEvent<HTMLImageElement>);
    expect(img.getAttribute('src')).toBe('/images/theatre-800.webp');
    expect(img.dataset.fallbackApplied).toBe('true');

    img.src = '/images/other.webp';
    handler({ currentTarget: img } as unknown as SyntheticEvent<HTMLImageElement>);
    expect(img.getAttribute('src')).toBe('/images/other.webp');
  });
});
