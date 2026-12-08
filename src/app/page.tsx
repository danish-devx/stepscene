import Dashboard from '@/components/dashboard/Dashboard';
import { topics } from '@/lib/registry';
import { absoluteUrl } from '@/lib/siteUrl';

/* ------------------------------------------------------------------ */
/* Home route — statically rendered Dashboard with structured data.    */
/* ------------------------------------------------------------------ */

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'StepScene',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    url: absoluteUrl('/'),
    description:
      'Interactive, step-by-step visualizations of 19 core JavaScript concepts — event loop, execution context, hoisting, closures, promises and more. Built for beginners and senior engineers.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'JavaScript topics on StepScene',
    itemListElement: topics.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.title,
      description: t.description,
      url: absoluteUrl(`/topic/${t.slug}`),
    })),
  },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Dashboard />
    </>
  );
}
