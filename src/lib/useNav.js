'use client';

/* ------------------------------------------------------------------ */
/* Navigation hook — the client-side twin of the real Next.js routes.  */
/*   goDashboard()      → /                                            */
/*   goTopic(slug)      → /topic/<slug>                                */
/*   goPlayground()     → /playground                                  */
/*   goQuiz()           → /quiz                                        */
/*   openInPlayground(seed) → /playground with an in-memory snippet    */
/*                                                                     */
/* Prefer <Link href=…> for plain anchors (SEO + prefetching); this    */
/* hook is for programmatic hand-offs that must carry state first      */
/* (playground seed) — and for places where a button already exists.   */
/* ------------------------------------------------------------------ */

import { useRouter } from 'next/navigation';
import { useStore } from './store';

export function useNav() {
  const router = useRouter();

  return {
    goDashboard: () => router.push('/'),
    goTopic: (slug) => router.push(`/topic/${slug}`),
    goPlayground: () => router.push('/playground'),
    goQuiz: () => router.push('/quiz'),
    /* hand a snippet to the playground: set seed, then navigate.
       seed = { code, title, source } — consumed (and cleared) by
       PlaygroundView on mount. Not persisted — a reload simply drops
       back to the default example.                                 */
    openInPlayground: (seed) => {
      useStore.setState({ playgroundSeed: seed });
      router.push('/playground');
    },
  };
}
