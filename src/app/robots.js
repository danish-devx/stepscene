import { siteUrl } from '@/lib/siteUrl';

/* ------------------------------------------------------------------ */
/* robots.txt — everything crawlable, sitemap announced.               */
/* ------------------------------------------------------------------ */

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
