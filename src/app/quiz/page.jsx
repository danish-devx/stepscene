import QuizView from '@/components/quiz/QuizView';

/* ------------------------------------------------------------------ */
/* /quiz — real route for the Quiz Arena.                              */
/* ------------------------------------------------------------------ */

export const metadata = {
  title: 'Quiz Arena — Predict the Output · StepScene',
  description:
    'Interview-style JavaScript snippets: predict the output, commit to an answer, then watch the code run. Every expected output is verified by the same engine that powers the Playground.',
  keywords: [
    'JavaScript quiz',
    'predict the output',
    'JavaScript interview questions',
    'JavaScript practice',
    'JS output questions',
  ],
  alternates: { canonical: '/quiz' },
  openGraph: {
    title: 'Quiz Arena — Predict the Output · StepScene',
    description:
      'Read the snippet, commit to an answer, and see the truth revealed — engine-verified outputs, interview-style questions.',
    url: '/quiz',
    siteName: 'StepScene',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quiz Arena — Predict the Output · StepScene',
    description: 'Interview-style JavaScript snippets, engine-verified answers.',
  },
};

export default function QuizRoute() {
  return <QuizView />;
}
