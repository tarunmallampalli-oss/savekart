import type { ItemPriceRow, Platform, PlatformSummary } from '@savekart/shared';

export interface ComparisonData {
  winner: Platform;
  savings: number;
  cartTotal: number;
  fastestPlatform: Platform;
  platforms: PlatformSummary[];
  items: ItemPriceRow[];
  isMockData: boolean;
  dataSource?: 'live' | 'mock_fallback';
  liveProviderFailed?: boolean;
  fallbackReason?: string | null;
}

export interface PlatformProvider {
  getComparisonData(pincode: string, items: string[]): Promise<ComparisonData>;
}
