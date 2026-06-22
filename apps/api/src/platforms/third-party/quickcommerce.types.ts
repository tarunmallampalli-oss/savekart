export type QuickCommercePlatformName = 'BlinkIt' | 'Zepto' | 'Swiggy';

export interface QuickCommercePlatformMeta {
  name: QuickCommercePlatformName;
  sla?: string;
  open?: boolean;
  storeId?: string | number;
}

export interface QuickCommerceProduct {
  id: string;
  name: string;
  brand?: string | null;
  available: boolean;
  mrp?: number;
  offer_price?: number;
  price?: number | string;
  quantity?: string;
  deeplink?: string;
  rating?: number | null;
  rating_count?: number | null;
  inventory?: number | null;
  platform?: QuickCommercePlatformMeta;
}

export interface QuickCommerceGroupSearchData {
  query: string;
  platforms: QuickCommercePlatformName[];
  lat: number;
  lon: number;
  credit_cost?: number;
  results: Record<string, QuickCommerceProduct[]>;
}

export interface QuickCommerceGroupSearchResponse {
  status: 'success' | 'error';
  request_id?: string;
  credits_remaining?: number;
  data: QuickCommerceGroupSearchData;
}

export interface QuickCommerceSearchParams {
  query: string;
  pincode: string;
  lat: number;
  lon: number;
  platforms?: QuickCommercePlatformName[];
}

export interface QuickCommerceClientConfig {
  baseUrl: string;
  apiKey: string;
  useRealApi: boolean;
  debug: boolean;
  timeoutMs: number;
}
