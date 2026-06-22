import type { QuickCommercePlatformName, QuickCommerceSearchParams } from './quickcommerce.types';
import { getProductOfferPrice } from './quickcommerce-price.utils';

export const DEFAULT_QUICKCOMMERCE_PLATFORMS: QuickCommercePlatformName[] = [
  'BlinkIt',
  'Zepto',
  'Swiggy',
];

export interface QuickCommerceSearchRequestSummary {
  query: string;
  pincode: string;
  lat: number;
  lon: number;
  platforms: string;
  url: string;
}

export interface QuickCommerceSampleProduct {
  platform: string;
  id?: string;
  name?: string;
  offer_price?: number;
  available?: boolean;
}

export interface QuickCommerceSearchDebugSummary {
  request: QuickCommerceSearchRequestSummary;
  status: number;
  topLevelKeys: string[];
  productCounts: Record<string, number>;
  sampleProducts: QuickCommerceSampleProduct[];
}

export function buildQuickCommerceGroupSearchUrl(
  baseUrl: string,
  params: QuickCommerceSearchParams,
): URL {
  const platforms = (params.platforms ?? DEFAULT_QUICKCOMMERCE_PLATFORMS).join(',');
  const url = new URL('/v1/groupsearch', baseUrl);
  url.searchParams.set('q', params.query);
  url.searchParams.set('lat', String(params.lat));
  url.searchParams.set('lon', String(params.lon));
  url.searchParams.set('platforms', platforms);
  url.searchParams.set('pincode', params.pincode);
  return url;
}

export function buildQuickCommerceSearchRequestSummary(
  baseUrl: string,
  params: QuickCommerceSearchParams,
): QuickCommerceSearchRequestSummary {
  const platforms = (params.platforms ?? DEFAULT_QUICKCOMMERCE_PLATFORMS).join(',');
  const url = buildQuickCommerceGroupSearchUrl(baseUrl, params);

  return {
    query: params.query,
    pincode: params.pincode,
    lat: params.lat,
    lon: params.lon,
    platforms,
    url: url.toString(),
  };
}

export function getTopLevelKeys(body: unknown): string[] {
  if (!body || typeof body !== 'object') {
    return [];
  }

  return Object.keys(body as Record<string, unknown>);
}

export function extractProductCounts(body: unknown): Record<string, number> {
  if (!body || typeof body !== 'object') {
    return {};
  }

  const record = body as Record<string, unknown>;
  const data = record.data;

  if (data && typeof data === 'object') {
    const dataRecord = data as Record<string, unknown>;

    if (dataRecord.results && typeof dataRecord.results === 'object') {
      return countPlatformArrays(dataRecord.results as Record<string, unknown>);
    }

    if (Array.isArray(dataRecord.products)) {
      return countProductsByPlatformField(dataRecord.products);
    }
  }

  if (record.results && typeof record.results === 'object') {
    return countPlatformArrays(record.results as Record<string, unknown>);
  }

  if (Array.isArray(record.products)) {
    return countProductsByPlatformField(record.products);
  }

  return {};
}

export function extractSampleProducts(body: unknown, limit = 6): QuickCommerceSampleProduct[] {
  const samples: QuickCommerceSampleProduct[] = [];

  if (!body || typeof body !== 'object') {
    return samples;
  }

  const record = body as Record<string, unknown>;
  const data = record.data;
  const dataRecord =
    data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined;

  if (dataRecord?.results && typeof dataRecord.results === 'object') {
    for (const [platform, products] of Object.entries(dataRecord.results)) {
      if (!Array.isArray(products)) {
        continue;
      }

      for (const product of products.slice(0, 2)) {
        const sample = sanitizeSampleProduct(platform, product);
        if (sample) {
          samples.push(sample);
        }
      }
    }
  } else {
    const products = Array.isArray(dataRecord?.products)
      ? dataRecord.products
      : Array.isArray(record.products)
        ? record.products
        : [];

    for (const product of products.slice(0, limit)) {
      const sample = sanitizeSampleProduct(readPlatformName(product), product);
      if (sample) {
        samples.push(sample);
      }
    }
  }

  return samples.slice(0, limit);
}

export function buildQuickCommerceSearchDebugSummary(options: {
  request: QuickCommerceSearchRequestSummary;
  status: number;
  body: unknown;
}): QuickCommerceSearchDebugSummary {
  return {
    request: options.request,
    status: options.status,
    topLevelKeys: getTopLevelKeys(options.body),
    productCounts: extractProductCounts(options.body),
    sampleProducts: extractSampleProducts(options.body),
  };
}

function countPlatformArrays(results: Record<string, unknown>): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const [platform, products] of Object.entries(results)) {
    counts[platform] = Array.isArray(products) ? products.length : 0;
  }

  return counts;
}

function countProductsByPlatformField(products: unknown[]): Record<string, number> {
  const counts: Record<string, number> = {};

  for (const product of products) {
    const platform = readPlatformName(product) || 'unknown';
    counts[platform] = (counts[platform] ?? 0) + 1;
  }

  return counts;
}

function readPlatformName(product: unknown): string {
  if (!product || typeof product !== 'object') {
    return 'unknown';
  }

  const record = product as Record<string, unknown>;
  const platform = record.platform;

  if (typeof platform === 'string') {
    return platform;
  }

  if (platform && typeof platform === 'object' && 'name' in platform) {
    const name = (platform as { name?: unknown }).name;
    return typeof name === 'string' ? name : 'unknown';
  }

  return 'unknown';
}

function sanitizeSampleProduct(
  platform: string,
  product: unknown,
): QuickCommerceSampleProduct | null {
  if (!product || typeof product !== 'object') {
    return null;
  }

  const record = product as Record<string, unknown>;

  return {
    platform,
    id: typeof record.id === 'string' ? record.id : undefined,
    name: typeof record.name === 'string' ? record.name : undefined,
    offer_price: getProductOfferPrice(record as never) ?? undefined,
    available:
      typeof record.available === 'boolean'
        ? record.available
        : typeof record.in_stock === 'boolean'
          ? record.in_stock
          : undefined,
  };
}
