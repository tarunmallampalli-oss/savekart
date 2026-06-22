import type { Platform } from '@savekart/shared';

export class PlatformResultDto {
  name!: Platform;
  total!: number;
  deliveryFee!: number;
  deliveryEtaMinutes!: number;
  isWinner!: boolean;
  isFastest!: boolean;
}

export class ItemComparisonDto {
  name!: string;
  slug!: string;
  prices!: Record<Platform, number>;
  cheapestPlatform!: Platform;
}

export class CompareMetaDto {
  pincode!: string;
  itemCount!: number;
  pricesVerifiedAt!: string;
  isMockData!: boolean;
  dataSource?: 'live' | 'mock_fallback';
  liveProviderFailed?: boolean;
  fallbackReason?: string | null;
  cacheHit?: boolean;
  cacheAgeSeconds?: number;
}

export class CompareResponseDto {
  winner!: Platform;
  savings!: number;
  cartTotal!: number;
  fastestPlatform!: Platform;
  platforms!: PlatformResultDto[];
  items!: ItemComparisonDto[];
  meta!: CompareMetaDto;
}
