import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Compass } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Global 404 — rendered inside the AppShell (sidebar/footer stay).    */
/* ------------------------------------------------------------------ */

export default function NotFound() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-28 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-lg shadow-wine/40">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="font-heading mt-6 text-4xl sm:text-5xl font-bold tracking-tight">
        404 — page not found
      </h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-md mx-auto">
        This URL does not exist. Every JavaScript concept lives on its own page —
        pick one from the dashboard and watch it run.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          asChild
          size="lg"
          className="rounded-full h-12 px-7 text-base shadow-lg shadow-wine/50"
        >
          <Link href="/">Back to all topics</Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="rounded-full h-12 px-7 text-base border-wine-bright/50 bg-accent/60 hover:border-wine-glow/70 hover:bg-accent"
        >
          <Link href="/playground">Open Code Playground</Link>
        </Button>
      </div>
    </div>
  );
}
