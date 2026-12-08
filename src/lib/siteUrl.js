/* ------------------------------------------------------------------ */
/* Canonical site URL — single source for metadata, JSON-LD, sitemap,  */
/* robots. Set NEXT_PUBLIC_SITE_URL in production (no trailing slash). */
/* ------------------------------------------------------------------ */
const raw =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://stepscene.app');

export const siteUrl = raw.replace(/\/+$/, '');

export const absoluteUrl = (path = '/') =>
  `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
