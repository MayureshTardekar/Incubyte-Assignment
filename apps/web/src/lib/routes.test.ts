import { describe, expect, it } from 'vitest';
import { DEFAULT_AUTH_REDIRECT, normalizeCategorySlug, safeRedirect } from './routes';

describe('routes helpers', () => {
  it('allows relative internal app routes and preserves query parameters', () => {
    expect(safeRedirect('/events')).toBe('/events');
    expect(safeRedirect('/events?category=music&q=jazz')).toBe('/events?category=music&q=jazz');
    expect(safeRedirect('/bookings')).toBe('/bookings');
    expect(safeRedirect('/admin/events')).toBe('/admin/events');
  });

  it('rejects open redirects, external URLs, and protocol schemes', () => {
    expect(safeRedirect('https://evil.example/phish')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('http://evil.example')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('//evil.example')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('/\\evil.example')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('/%2f/evil.example')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('javascript:alert(1)')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('/javascript:alert(1)')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('%E0%A4%A')).toBe(DEFAULT_AUTH_REDIRECT);
  });

  it('avoids login/register/landing redirect loops', () => {
    expect(safeRedirect('/')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('/login')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect('/register')).toBe(DEFAULT_AUTH_REDIRECT);
    expect(safeRedirect(null)).toBe(DEFAULT_AUTH_REDIRECT);
  });

  it('normalizes known category slugs and ignores unknown ones', () => {
    expect(normalizeCategorySlug('MUSIC')).toBe('music');
    expect(normalizeCategorySlug(' Concert ')).toBe('concert');
    expect(normalizeCategorySlug('opera')).toBeUndefined();
    expect(normalizeCategorySlug('')).toBeUndefined();
    expect(normalizeCategorySlug(null)).toBeUndefined();
  });
});
