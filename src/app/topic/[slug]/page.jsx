import { notFound } from 'next/navigation';
import TopicPage from '@/components/topic/TopicPage';
import { topics, getTopicMeta } from '@/lib/registry';
import { getTopic } from '@/data/topics';
import { absoluteUrl } from '@/lib/siteUrl';

/* ------------------------------------------------------------------ */
/* Real route per topic — statically generated at build time so the    */
/* full lesson content (hero, walkthrough, theory, mistakes, interview */
/* questions) is crawlable HTML, one URL per concept:                  */
/*   /topic/event-loop, /topic/closures, …                             */
/* ------------------------------------------------------------------ */

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const meta = getTopicMeta(slug);
  if (!meta) return {};
  const title = `${meta.title} — StepScene`;
  return {
    title,
    description: meta.description,
    keywords: meta.tags,
    alternates: { canonical: `/topic/${slug}` },
    openGraph: {
      title,
      description: meta.description,
      url: `/topic/${slug}`,
      siteName: 'StepScene',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: meta.description,
    },
  };
}

export default async function TopicRoute({ params }) {
  const { slug } = await params;
  const meta = getTopicMeta(slug);
  const topic = getTopic(slug);
  if (!meta || !topic) notFound();

  /* duration strings like "10 min" → ISO 8601 "PT10M" */
  const mins = parseInt(meta.duration, 10);
  const timeRequired = Number.isFinite(mins) ? `PT${mins}M` : undefined;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: `${meta.title} — see it run step by step`,
      description: meta.description,
      keywords: meta.tags.join(', '),
      inLanguage: 'en',
      learningResourceType: 'Interactive visualization',
      educationalLevel: meta.level,
      timeRequired,
      url: absoluteUrl(`/topic/${slug}`),
      isAccessibleForFree: true,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        {
          '@type': 'ListItem',
          position: 2,
          name: meta.title,
          item: absoluteUrl(`/topic/${slug}`),
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TopicPage slug={slug} />
    </>
  );
}
