/**
 * Public site URL resolution for the card footer "做同款" (Make Yours) promo QR & link.
 * Priority:
 *   1. Build-time VITE_SITE_URL env var (recommended when deploying under a custom domain)
 *   2. Runtime window.location.origin (auto-adapts to whichever domain serves the app)
 */

const ENV_SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() || '';

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getPromoSiteUrl(): string {
  const fromEnv = normalizeUrl(ENV_SITE_URL);
  if (fromEnv) return fromEnv;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

export function formatPromoDisplayUrl(url: string): string {
  if (!url) return 'HOSHIMUSUBI';
  return url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}
