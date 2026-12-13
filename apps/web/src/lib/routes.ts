export const DEFAULT_AUTH_REDIRECT = '/events';

export const CATEGORY_SLUGS = [
  'concert',
  'music',
  'conference',
  'comedy',
  'sports',
  'theatre',
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

const CATEGORY_MAP: Record<string, CategorySlug> = {
  concert: 'concert',
  music: 'music',
  conference: 'conference',
  comedy: 'comedy',
  sports: 'sports',
  theatre: 'theatre',
};

export function normalizeCategorySlug(raw: unknown): CategorySlug | undefined {
  if (typeof raw !== 'string') return undefined;
  return CATEGORY_MAP[raw.trim().toLowerCase()];
}

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

export function safeRedirect(target: unknown, fallback = DEFAULT_AUTH_REDIRECT): string {
  if (typeof target !== 'string') return fallback;

  const trimmed = target.trim();
  if (!trimmed || !trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return fallback;
  }

  if (
    decoded.startsWith('//') ||
    decoded.includes('\\') ||
    hasControlChars(trimmed) ||
    hasControlChars(decoded) ||
    /^\/?[a-zA-Z][a-zA-Z0-9+.-]*:/i.test(decoded)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'https://encore.local');
    if (parsed.origin !== 'https://encore.local' || parsed.pathname.startsWith('//')) {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (
      parsed.pathname === '/' ||
      parsed.pathname === '/login' ||
      parsed.pathname === '/register'
    ) {
      return fallback;
    }

    return normalized;
  } catch {
    return fallback;
  }
}
