import type { Platform } from './platform';

export interface CompareRequest {
  pincode: string;
  items: string[];
}

export interface PlatformSummary {
  name: Platform;
  total: number;
  deliveryFee: number;
  deliveryEtaMinutes: number;
  isWinner: boolean;
  isFastest: boolean;
}

export interface ItemPriceRow {
  name: string;
  slug: string;
  prices: Record<Platform, number>;
  cheapestPlatform: Platform;
}

export interface CompareMeta {
  pincode: string;
  itemCount: number;
  pricesVerifiedAt: string;
  isMockData: boolean;
  dataSource?: 'live' | 'mock_fallback';
  liveProviderFailed?: boolean;
  fallbackReason?: string | null;
  cacheHit?: boolean;
  cacheAgeSeconds?: number;
}

export interface CompareResponse {
  winner: Platform;
  savings: number;
  cartTotal: number;
  fastestPlatform?: Platform;
  platforms: PlatformSummary[];
  items: ItemPriceRow[];
  meta?: CompareMeta;
}
