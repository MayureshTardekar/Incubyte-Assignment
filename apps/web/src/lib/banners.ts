import type { SyntheticEvent } from 'react';

export interface ResponsiveAsset {
  key: string;
  src: string;
  jpg: string;
  webpSrcSet: string;
  sizes: string;
  objectPosition: string;
}

export interface EventBannerInput {
  imageUrl?: string | null;
  eventCode?: string | null;
  category: string;
}

export interface ResolvedEventBanner {
  customSrc: string | null;
  asset: ResponsiveAsset;
  objectPosition: string;
}

const DEFAULT_SIZES = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';

export const HERO_ASSET: ResponsiveAsset = {
  key: 'hero',
  src: '/images/hero-1600.webp',
  jpg: '/images/hero-1600.jpg',
  webpSrcSet: '/images/hero-800.webp 800w, /images/hero-1600.webp 1600w',
  sizes: '100vw',
  objectPosition: '50% 42%',
};

export const AUTH_ASSET: ResponsiveAsset = {
  key: 'auth',
  src: '/images/auth-1200.webp',
  jpg: '/images/auth-1200.jpg',
  webpSrcSet: '/images/auth-600.webp 600w, /images/auth-1200.webp 1200w',
  sizes: '(max-width: 1024px) 100vw, 45vw',
  objectPosition: '55% 45%',
};

function makePoster(key: string, objectPosition: string): ResponsiveAsset {
  return {
    key,
    src: `/images/${key}-800.webp`,
    jpg: `/images/${key}-800.jpg`,
    webpSrcSet: `/images/${key}-400.webp 400w, /images/${key}-800.webp 800w`,
    sizes: DEFAULT_SIZES,
    objectPosition,
  };
}

export const POSTER_ASSETS = {
  concert: makePoster('concert', '50% 44%'),
  music: makePoster('music', '36% 24%'),
  sunset: makePoster('sunset', '50% 58%'),
  conference: makePoster('conference', '46% 52%'),
  founders: makePoster('founders', '50% 56%'),
  comedy: makePoster('comedy', '50% 44%'),
  sports: makePoster('sports', '50% 58%'),
  theatre: makePoster('theatre', '50% 56%'),
} as const satisfies Record<string, ResponsiveAsset>;

const CATEGORY_ASSETS: Record<string, ResponsiveAsset> = {
  concert: POSTER_ASSETS.concert,
  music: POSTER_ASSETS.music,
  conference: POSTER_ASSETS.conference,
  comedy: POSTER_ASSETS.comedy,
  sports: POSTER_ASSETS.sports,
  theatre: POSTER_ASSETS.theatre,
};

const EVENT_CODE_ASSETS: Record<string, ResponsiveAsset> = {
  'NEON-2026': POSTER_ASSETS.concert,
  'JAZZ-01': POSTER_ASSETS.music,
  'SUNSET-04': POSTER_ASSETS.sunset,
  'REACT-IND': POSTER_ASSETS.conference,
  'FOUNDERS-01': POSTER_ASSETS.founders,
  'COMEDY-UNF': POSTER_ASSETS.comedy,
  'MI-VS-CSK': POSTER_ASSETS.sports,
  'HAMLET-MOD': POSTER_ASSETS.theatre,
  'LAUNCH-PARTY': POSTER_ASSETS.concert,
};

export const HERO_BANNER = HERO_ASSET.src;
export const FALLBACK_BANNER = POSTER_ASSETS.concert.src;

export function getCategoryAsset(category: string): ResponsiveAsset {
  return CATEGORY_ASSETS[category.trim().toLowerCase()] ?? POSTER_ASSETS.concert;
}

export function getCategoryBanner(category: string): string {
  return getCategoryAsset(category).src;
}

export function resolveEventBanner(event: EventBannerInput): ResolvedEventBanner {
  const categoryAsset = getCategoryAsset(event.category);
  const normalizedCode = event.eventCode?.trim().toUpperCase() ?? '';
  const codeAsset = EVENT_CODE_ASSETS[normalizedCode];
  const fallbackAsset = codeAsset ?? categoryAsset;

  const custom = event.imageUrl?.trim();
  if (custom) {
    return {
      customSrc: custom,
      asset: fallbackAsset,
      objectPosition: '50% 50%',
    };
  }

  return {
    customSrc: null,
    asset: fallbackAsset,
    objectPosition: fallbackAsset.objectPosition,
  };
}

export function getEventBanner(event: EventBannerInput): string {
  const resolved = resolveEventBanner(event);
  return resolved.customSrc ?? resolved.asset.src;
}

export function fallbackBannerOnError(category: string, eventCode?: string | null) {
  const fallback = eventCode
    ? resolveEventBanner({ category, eventCode }).asset.src
    : getCategoryBanner(category);

  return (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';
    img.src = fallback;
  };
}
