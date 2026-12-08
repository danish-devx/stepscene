import PlaygroundView from '@/components/playground/PlaygroundView';

/* ------------------------------------------------------------------ */
/* /playground — real route. The view itself is interactive (editor +  */
/* simulated engine), the intro copy below the fold stays crawlable.   */
/* ------------------------------------------------------------------ */

export const metadata = {
  title: 'Code Playground — StepScene',
  description:
    'Paste any JavaScript snippet and watch a simulated engine run it step by step — execution contexts, heap, call stack, Web APIs, microtasks, tasks and the event loop, narrated line by line.',
  keywords: [
    'JavaScript playground',
    'JavaScript engine simulator',
    'event loop playground',
    'step by step JavaScript execution',
    'online JavaScript runner',
  ],
  alternates: { canonical: '/playground' },
  openGraph: {
    title: 'Code Playground — StepScene',
    description:
      'Paste JavaScript, press Run and watch the simulated engine narrate every step — contexts, heap, queues and the event loop.',
    url: '/playground',
    siteName: 'StepScene',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Code Playground — StepScene',
    description: 'Paste JavaScript and watch it run step by step.',
  },
};

export default function PlaygroundRoute() {
  return <PlaygroundView />;
}
