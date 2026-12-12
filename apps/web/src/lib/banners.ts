import type { SyntheticEvent } from 'react';

export const HERO_BANNER = '/banners/hero-stage.jpg';
export const FALLBACK_BANNER = '/banners/concert.jpg';

const CATEGORY_BANNERS: Record<string, string> = {
  concert: '/banners/concert.jpg',
  music: '/banners/music.jpg',
  conference: '/banners/conference.jpg',
  comedy: '/banners/comedy.jpg',
  sports: '/banners/sports.jpg',
  theatre: '/banners/theatre.jpg',
};

export function getCategoryBanner(category: string): string {
  return CATEGORY_BANNERS[category.trim().toLowerCase()] ?? FALLBACK_BANNER;
}

export function getEventBanner(event: {
  imageUrl?: string | null;
  category: string;
}): string {
  const custom = event.imageUrl?.trim();
  return custom ? custom : getCategoryBanner(event.category);
}

export function fallbackBannerOnError(category: string) {
  const fallback = getCategoryBanner(category);
  return (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';
    img.src = fallback;
  };
}
