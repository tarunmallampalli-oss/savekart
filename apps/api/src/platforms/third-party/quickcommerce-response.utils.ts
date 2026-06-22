import { DEFAULT_QUICKCOMMERCE_PLATFORMS } from './quickcommerce-debug.utils';
import type {
  QuickCommerceGroupSearchResponse,
  QuickCommercePlatformName,
  QuickCommerceProduct,
} from './quickcommerce.types';

const EXPECTED_PLATFORMS = DEFAULT_QUICKCOMMERCE_PLATFORMS;

export function readQuickCommercePlatformName(product: unknown): QuickCommercePlatformName | null {
  if (!product || typeof product !== 'object') {
    return null;
  }

  const record = product as Record<string, unknown>;
  const platform = record.platform;

  if (typeof platform === 'string') {
    return normalizePlatformKey(platform);
  }

  if (platform && typeof platform === 'object' && 'name' in platform) {
    const name = (platform as { name?: unknown }).name;
    return typeof name === 'string' ? normalizePlatformKey(name) : null;
  }

  return null;
}

export function normalizePlatformKey(platform: string): QuickCommercePlatformName | null {
  const normalized = platform.trim().toLowerCase();

  if (normalized === 'blinkit') {
    return 'BlinkIt';
  }

  if (normalized === 'zepto') {
    return 'Zepto';
  }

  if (normalized === 'swiggy' || normalized === 'instamart') {
    return 'Swiggy';
  }

  if (EXPECTED_PLATFORMS.includes(platform as QuickCommercePlatformName)) {
    return platform as QuickCommercePlatformName;
  }

  return null;
}

export function normalizeGroupSearchResponse(body: unknown): QuickCommerceGroupSearchResponse {
  if (!body || typeof body !== 'object') {
    return {
      status: 'error',
      data: {
        query: '',
        platforms: [...EXPECTED_PLATFORMS],
        lat: 0,
        lon: 0,
        results: {},
      },
    };
  }

  const record = body as Record<string, unknown>;
  const data =
    record.data && typeof record.data === 'object'
      ? ({ ...(record.data as Record<string, unknown>) } as Record<string, unknown>)
      : ({} as Record<string, unknown>);

  if (!data.results || typeof data.results !== 'object') {
    data.results = buildResultsFromProducts(data.products);
  }

  const normalizedResults = normalizeResultsMap(data.results as Record<string, unknown>);
  const dataRecord = data as Record<string, unknown>;

  return {
    status: record.status === 'error' ? 'error' : 'success',
    request_id: typeof record.request_id === 'string' ? record.request_id : undefined,
    credits_remaining:
      typeof record.credits_remaining === 'number' ? record.credits_remaining : undefined,
    data: {
      query: typeof dataRecord.query === 'string' ? dataRecord.query : '',
      platforms: Array.isArray(dataRecord.platforms)
        ? (dataRecord.platforms as QuickCommerceGroupSearchResponse['data']['platforms'])
        : [...EXPECTED_PLATFORMS],
      lat: typeof dataRecord.lat === 'number' ? dataRecord.lat : 0,
      lon: typeof dataRecord.lon === 'number' ? dataRecord.lon : 0,
      credit_cost: typeof dataRecord.credit_cost === 'number' ? dataRecord.credit_cost : undefined,
      results: normalizedResults,
    },
  };
}

export function getMissingPlatforms(response: QuickCommerceGroupSearchResponse): string[] {
  return EXPECTED_PLATFORMS.filter((platform) => {
    const products = response.data.results[platform];
    return !Array.isArray(products) || products.length === 0;
  });
}

export function isGroupSearchResponseComplete(response: QuickCommerceGroupSearchResponse): boolean {
  return getMissingPlatforms(response).length === 0;
}

function buildResultsFromProducts(products: unknown): Record<string, QuickCommerceProduct[]> {
  const results: Record<string, QuickCommerceProduct[]> = {};

  if (!Array.isArray(products)) {
    return results;
  }

  for (const product of products) {
    const platform = readQuickCommercePlatformName(product);

    if (!platform) {
      continue;
    }

    results[platform] ??= [];
    results[platform].push(product as QuickCommerceProduct);
  }

  return results;
}

function normalizeResultsMap(
  results: Record<string, unknown>,
): Record<string, QuickCommerceProduct[]> {
  const normalized: Record<string, QuickCommerceProduct[]> = {};

  for (const [platformName, products] of Object.entries(results)) {
    const platform = normalizePlatformKey(platformName);

    if (!platform || !Array.isArray(products)) {
      continue;
    }

    normalized[platform] = products as QuickCommerceProduct[];
  }

  return normalized;
}
