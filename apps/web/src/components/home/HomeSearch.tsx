'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BadgePercent } from 'lucide-react';
import { toast } from 'sonner';

import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompareButton } from '@/components/home/CompareButton';
import { HeroIllustration } from '@/components/home/HeroIllustration';
import { ItemChipList } from '@/components/home/ItemChipList';
import { ItemSearch } from '@/components/home/ItemSearch';
import { PincodeInput } from '@/components/home/PincodeInput';
import { PopularSearches } from '@/components/home/PopularSearches';
import { SocialProof } from '@/components/home/SocialProof';
import { comparePrices, CompareApiError } from '@/lib/api';
import { hasCompareItem, type CompareItem } from '@/lib/compare-items';
import { saveCompareResult } from '@/lib/compare-session';
import { buildResultsPath, isValidCompareSearch } from '@/lib/results-navigation';
import { isValidHyderabadPincode } from '@/lib/validators';

const PLATFORMS = ['Zepto', 'Blinkit', 'Instamart'] as const;

export function HomeSearch() {
  const router = useRouter();
  const [pincode, setPincode] = useState('500081');
  const [items, setItems] = useState<CompareItem[]>([]);
  const [isComparing, setIsComparing] = useState(false);

  const canCompare = isValidHyderabadPincode(pincode) && items.length > 0;

  const addItem = useCallback((item: CompareItem) => {
    setItems((current) => {
      if (hasCompareItem(current, item.slug)) {
        return current;
      }
      return [...current, item];
    });
  }, []);

  const removeItem = useCallback((slug: string) => {
    setItems((current) => current.filter((existing) => existing.slug !== slug));
  }, []);

  const handlePopularSelect = useCallback(
    (item: CompareItem) => {
      addItem(item);
    },
    [addItem],
  );

  const handleCompare = useCallback(async () => {
    if (!isValidHyderabadPincode(pincode) || items.length === 0) {
      return;
    }

    if (!isValidCompareSearch(pincode, items)) {
      return;
    }

    setIsComparing(true);

    try {
      const apiItems = items.map((item) => item.slug);
      const response = await comparePrices(pincode, apiItems);

      saveCompareResult({
        pincode,
        items,
        response,
      });

      router.push(buildResultsPath(pincode, items));
    } catch (error) {
      if (error instanceof CompareApiError) {
        toast.error(error.message);
      } else {
        toast.error('Unable to compare prices right now. Please try again.');
      }
    } finally {
      setIsComparing(false);
    }
  }, [items, pincode, router]);

  return (
    <div className="saas-mesh-bg flex min-h-screen flex-col">
      <Header pincode={pincode} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 lg:px-8">
        {/* Hero */}
        <section className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
              <BadgePercent className="h-4 w-4" />
              You can save up to 15%
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground lg:text-5xl lg:leading-[1.1]">
              Find the cheapest groceries{' '}
              <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
                across all stores
              </span>
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Compare prices from Blinkit, Zepto, and Instamart in one search. Save money
              without hopping between apps.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {PLATFORMS.map((platform) => (
                <span
                  key={platform}
                  className="rounded-full border border-border/80 bg-white/80 px-4 py-1.5 text-sm font-medium text-foreground shadow-sm"
                >
                  {platform}
                </span>
              ))}
            </div>

            <SocialProof />
          </div>

          <HeroIllustration />
        </section>

        {/* Search area */}
        <section className="pb-16 lg:pb-24">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
            <Card className="saas-card border-border/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl">Build your grocery list</CardTitle>
                <CardDescription className="text-base">
                  Enter your delivery pincode and add items to compare across platforms.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <PincodeInput value={pincode} onChange={setPincode} />
                <ItemSearch items={items} onAddItem={addItem} />
                <ItemChipList items={items} onRemoveItem={removeItem} />
                <CompareButton
                  itemCount={items.length}
                  disabled={!canCompare}
                  isLoading={isComparing}
                  onClick={() => void handleCompare()}
                />
              </CardContent>
            </Card>

            <Card className="saas-card border-primary/10 bg-gradient-to-b from-white to-green-50/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">Quick add</CardTitle>
                <CardDescription>
                  Popular items — one tap to add to your comparison list.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PopularSearches items={items} onSelectItem={handlePopularSelect} />
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
