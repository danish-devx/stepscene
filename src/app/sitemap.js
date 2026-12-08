import { topics } from '@/lib/registry';
import { siteUrl } from '@/lib/siteUrl';

/* ------------------------------------------------------------------ */
/* sitemap.xml — home, playground, quiz + one URL per topic.           */
/* Served by Next at /sitemap.xml. Set NEXT_PUBLIC_SITE_URL so the     */
/* deployed domain (not the placeholder) lands in the file.            */
/* ------------------------------------------------------------------ */

export default function sitemap() {
  const now = new Date();
  const staticRoutes = ['', '/playground', '/quiz'].map((path) => ({
    url: `${siteUrl}${path || '/'}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: path === '' ? 1 : 0.8,
  }));
  const topicRoutes = topics.map((t) => ({
    url: `${siteUrl}/topic/${t.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: t.featured ? 0.9 : 0.8,
  }));
  return [...staticRoutes, ...topicRoutes];
}
