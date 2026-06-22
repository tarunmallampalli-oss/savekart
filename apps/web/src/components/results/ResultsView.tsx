'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Share2 } from 'lucide-react';

import { Header } from '@/components/layout/Header';
import { ItemComparisonTable } from '@/components/results/ItemComparisonTable';
import { LivePriceBadge } from '@/components/results/LivePriceBadge';
import { MockFallbackNotice } from '@/components/results/MockFallbackNotice';
import { MonthlySavingsCard } from '@/components/results/MonthlySavingsCard';
import { PlatformCard } from '@/components/results/PlatformCard';
import { PrimaryCTA } from '@/components/results/PrimaryCTA';
import { RecommendationCard } from '@/components/results/RecommendationCard';
import { SavingsInsight } from '@/components/results/SavingsInsight';
import { SelectedItemsSummary } from '@/components/results/SelectedItemsSummary';
import { Button } from '@/components/ui/button';
import { loadCompareResult, type StoredCompareResult } from '@/lib/compare-session';

export function ResultsView() {
  const [storedResult, setStoredResult] = useState<StoredCompareResult | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setStoredResult(loadCompareResult());
    setIsReady(true);
  }, []);

  const handleShare = useCallback(async () => {
    if (!storedResult) return;

    const { response: result } = storedResult;
    const shareUrl = window.location.href;
    const shareText = `SaveKart found ${result.winner} as the cheapest option. I save ₹${result.savings} on my grocery cart!`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'SaveKart Results', text: shareText, url: shareUrl });
        return;
      } catch {
        // User cancelled or share failed — fall through to clipboard
      }
    }

    await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
  }, [storedResult]);

  if (!isReady) {
    return (
      <div className="saas-mesh-bg flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading results...</p>
      </div>
    );
  }

  if (!storedResult) {
    return (
      <div className="saas-mesh-bg flex min-h-screen flex-col">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
          <p className="text-lg font-medium text-foreground">No comparison data found</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Start a new search on the home page to compare grocery prices across platforms.
          </p>
          <Button asChild className="w-fit">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Search
            </Link>
          </Button>
        </main>
      </div>
    );
  }

  const { pincode, items: selectedItems, response: result } = storedResult;

  const sortedPlatforms = [...result.platforms].sort((a, b) => {
    if (a.isWinner) return -1;
    if (b.isWinner) return 1;
    return a.total - b.total;
  });

  return (
    <div className="saas-mesh-bg flex min-h-screen flex-col">
      <Header pincode={pincode} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" asChild className="w-fit">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Search
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => void handleShare()}
            className="w-fit border-primary/30 text-primary hover:bg-primary/5"
          >
            <Share2 className="h-4 w-4" />
            Share Result
          </Button>
        </div>

        <div className="space-y-10">
          <section className="space-y-4">
            <RecommendationCard result={result} />
            {result.meta?.dataSource === 'mock_fallback' ? <MockFallbackNotice /> : null}
            {result.meta?.dataSource === 'live' ? (
              <LivePriceBadge pricesVerifiedAt={result.meta?.pricesVerifiedAt} />
            ) : null}
            <PrimaryCTA platform={result.winner} />
          </section>

          <section className="mx-auto max-w-md">
            <MonthlySavingsCard weeklySavings={result.savings} />
          </section>

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:items-stretch">
            {sortedPlatforms.map((platform) => (
              <PlatformCard
                key={platform.name}
                platform={platform}
                isFastest={platform.isFastest}
                className={platform.isWinner ? 'sm:col-span-2 lg:col-span-1' : undefined}
              />
            ))}
          </section>

          <SavingsInsight result={result} />

          <section className="space-y-5">
            <SelectedItemsSummary items={selectedItems} />
            <ItemComparisonTable result={result} />
          </section>

          <p className="border-t border-border/60 pt-6 text-center text-xs leading-relaxed text-muted-foreground">
            Prices and availability may vary by location and time.
            <br />
            SaveKart compares the latest available pricing information.
          </p>
        </div>
      </main>
    </div>
  );
}
