import { Suspense } from 'react';

import { ResultsView } from '@/components/results/ResultsView';

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="saas-mesh-bg flex min-h-screen items-center justify-center">
          <p className="text-muted-foreground">Loading results...</p>
        </div>
      }
    >
      <ResultsView />
    </Suspense>
  );
}
