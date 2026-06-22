import { Logger } from '@nestjs/common';
import type { Platform } from '@savekart/shared';

import { PLATFORM_ORDER } from '../../compare/item-aliases';
import type { ComparisonData } from '../platform-provider.interface';
import { shouldUseQuickCommerceDebug } from './quickcommerce.client';
import {
  getProductMatchAliases,
  productNameMatchesAliases,
} from './quickcommerce-product.aliases';
import { extractPriceFieldSnapshot, getProductOfferPrice } from './quickcommerce-price.utils';
import type {
  QuickCommerceGroupSearchResponse,
  QuickCommercePlatformName,
  QuickCommerceProduct,
} from './quickcommerce.types';

const mapperLogger = new Logger('QuickCommerceMapper');

export const QUICKCOMMERCE_PLATFORM_MAP: Record<QuickCommercePlatformName, Platform> = {
  BlinkIt: 'Blinkit',
  Zepto: 'Zepto',
  Swiggy: 'Instamart',
};

export interface MappedCartItem {
  slug: string;
  displayName: string;
  prices: Record<Platform, number>;
}

export interface PlatformDeliveryConfig {
  deliveryFee: number;
  deliveryEtaMinutes: number;
}

export interface QuickCommerceMatchedProductSummary {
  id: string;
  name: string;
  price: number;
  available: boolean;
  score: number;
}

export interface QuickCommercePlatformMatchSummary {
  platform: Platform;
  quickCommercePlatform: string;
  candidateCount: number;
  matchedProducts: QuickCommerceMatchedProductSummary[];
  selectedProduct: QuickCommerceMatchedProductSummary | null;
  priceFieldSample?: Record<string, unknown>;
}

export interface QuickCommerceMatchDebugResult {
  requestedItem: string;
  slug: string;
  candidateCount: number;
  platforms: QuickCommercePlatformMatchSummary[];
  selectedProducts: Partial<Record<Platform, QuickCommerceMatchedProductSummary>>;
  cartItem: MappedCartItem | null;
}

export function parseSlaToMinutes(sla?: string): number | null {
  if (!sla) {
    return null;
  }

  const match = sla.match(/(\d+)\s*min/i);
  return match ? Number.parseInt(match[1], 10) : null;
}

export function mapQuickCommercePlatformName(name: QuickCommercePlatformName): Platform {
  return QUICKCOMMERCE_PLATFORM_MAP[name];
}

export function resolveQuickCommerceResultPlatform(platformName: string): Platform | null {
  const normalized = platformName.trim().toLowerCase();

  if (normalized === 'blinkit') {
    return 'Blinkit';
  }

  if (normalized === 'zepto') {
    return 'Zepto';
  }

  if (normalized === 'swiggy') {
    return 'Instamart';
  }

  if (platformName in QUICKCOMMERCE_PLATFORM_MAP) {
    return mapQuickCommercePlatformName(platformName as QuickCommercePlatformName);
  }

  return null;
}

export function scoreProductCandidate(
  product: QuickCommerceProduct,
  aliases: string[],
): number | null {
  const price = getProductOfferPrice(product);

  if (price === null || !productNameMatchesAliases(product.name, aliases)) {
    return null;
  }

  const normalizedName = product.name.trim().toLowerCase();
  let aliasScore = 0;

  for (const alias of aliases) {
    const normalizedAlias = alias.trim().toLowerCase();

    if (normalizedName === normalizedAlias) {
      aliasScore = Math.max(aliasScore, 1_000);
    } else if (normalizedName.includes(normalizedAlias)) {
      aliasScore = Math.max(aliasScore, 100 + normalizedAlias.length);
    }
  }

  const availabilityScore = product.available ? 50 : 0;
  const priceScore = Math.max(0, 200 - price);

  return aliasScore + availabilityScore + priceScore;
}

export function filterCandidateProducts(
  products: QuickCommerceProduct[],
  aliases: string[],
): QuickCommerceProduct[] {
  return products.filter((product) => productNameMatchesAliases(product.name, aliases));
}

export function pickBestMatchingProduct(
  products: QuickCommerceProduct[],
  aliases: string[],
): QuickCommerceProduct | null {
  let bestProduct: QuickCommerceProduct | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const product of products) {
    const score = scoreProductCandidate(product, aliases);

    if (score === null) {
      continue;
    }

    const price = getProductOfferPrice(product)!;

    if (
      score > bestScore ||
      (score === bestScore &&
        bestProduct &&
        price < (getProductOfferPrice(bestProduct) ?? Number.POSITIVE_INFINITY))
    ) {
      bestProduct = product;
      bestScore = score;
    }
  }

  return bestProduct;
}

export function pickBestProduct(products: QuickCommerceProduct[]): QuickCommerceProduct | null {
  const pricedProducts = products
    .map((product) => ({
      product,
      price: getProductOfferPrice(product),
    }))
    .filter(
      (entry): entry is { product: QuickCommerceProduct; price: number } => entry.price !== null,
    );

  if (pricedProducts.length === 0) {
    return products[0] ?? null;
  }

  const availableProducts = pricedProducts.filter((entry) => entry.product.available);
  const candidates = availableProducts.length > 0 ? availableProducts : pricedProducts;

  return candidates.reduce((best, entry) => (entry.price < best.price ? entry : best)).product;
}

export function summarizeMatchedProduct(
  product: QuickCommerceProduct,
  aliases: string[],
): QuickCommerceMatchedProductSummary {
  return {
    id: product.id,
    name: product.name,
    price: getProductOfferPrice(product) ?? 0,
    available: product.available,
    score: scoreProductCandidate(product, aliases) ?? 0,
  };
}

export function buildQuickCommerceMatchDebugResult(
  slug: string,
  searchTerm: string,
  response: QuickCommerceGroupSearchResponse,
): QuickCommerceMatchDebugResult {
  const aliases = getProductMatchAliases(slug, searchTerm);
  const platforms: QuickCommercePlatformMatchSummary[] = [];
  const selectedProducts: Partial<Record<Platform, QuickCommerceMatchedProductSummary>> = {};
  let totalCandidates = 0;

  for (const [platformName, products] of Object.entries(response.data.results)) {
    const savekartPlatform = resolveQuickCommerceResultPlatform(platformName);

    if (!savekartPlatform) {
      continue;
    }

    const candidateProducts = filterCandidateProducts(products, aliases);
    totalCandidates += products.length;

    const matchedProducts = candidateProducts
      .map((product) => summarizeMatchedProduct(product, aliases))
      .sort((left, right) => right.score - left.score)
      .slice(0, 5);

    const selected = pickBestMatchingProduct(products, aliases);
    const selectedProduct = selected ? summarizeMatchedProduct(selected, aliases) : null;
    const priceFieldSample =
      candidateProducts[0] !== undefined
        ? extractPriceFieldSnapshot(candidateProducts[0])
        : products[0] !== undefined
          ? extractPriceFieldSnapshot(products[0])
          : undefined;

    if (selectedProduct) {
      selectedProducts[savekartPlatform] = selectedProduct;
    }

    platforms.push({
      platform: savekartPlatform,
      quickCommercePlatform: platformName,
      candidateCount: products.length,
      matchedProducts,
      selectedProduct,
      priceFieldSample,
    });
  }

  const cartItem = mapSearchResponseToCartItem(slug, searchTerm, response);

  return {
    requestedItem: searchTerm,
    slug,
    candidateCount: totalCandidates,
    platforms,
    selectedProducts,
    cartItem,
  };
}

export function mapSearchResponseToCartItem(
  slug: string,
  searchTerm: string,
  response: QuickCommerceGroupSearchResponse,
): MappedCartItem | null {
  const aliases = getProductMatchAliases(slug, searchTerm);
  const prices = {} as Record<Platform, number>;
  const matchedByPlatform: string[] = [];
  let displayName: string | null = null;
  const allCandidateNames: string[] = [];

  for (const [platformName, products] of Object.entries(response.data.results)) {
    const savekartPlatform = resolveQuickCommerceResultPlatform(platformName);

    if (!savekartPlatform) {
      continue;
    }

    allCandidateNames.push(...products.map((product) => product.name));

    const product = pickBestMatchingProduct(products, aliases);

    if (!product) {
      continue;
    }

    const price = getProductOfferPrice(product);

    if (price === null) {
      continue;
    }

    prices[savekartPlatform] = price;
    matchedByPlatform.push(`${savekartPlatform}: ${product.name}`);
    displayName ??= product.name;
  }

  logMapperMatchDebug(searchTerm, allCandidateNames, matchedByPlatform);

  for (const platform of PLATFORM_ORDER) {
    if (prices[platform] === undefined) {
      return null;
    }
  }

  return {
    slug,
    displayName: displayName ?? slug,
    prices,
  };
}

export function mapResponse(
  cartItems: MappedCartItem[],
  platformDelivery: Record<Platform, PlatformDeliveryConfig>,
  options: { isMockData: boolean },
): ComparisonData {
  const itemRows = cartItems.map((item) => {
    const cheapestPlatform = PLATFORM_ORDER.reduce((cheapest, platform) =>
      item.prices[platform] < item.prices[cheapest] ? platform : cheapest,
    );

    return {
      name: item.displayName,
      slug: item.slug,
      prices: item.prices,
      cheapestPlatform,
    };
  });

  const platformTotals = {} as Record<Platform, number>;

  for (const platform of PLATFORM_ORDER) {
    const itemsSubtotal = cartItems.reduce((sum, item) => sum + item.prices[platform], 0);
    platformTotals[platform] = itemsSubtotal + platformDelivery[platform].deliveryFee;
  }

  const winner = PLATFORM_ORDER.reduce((currentWinner, platform) =>
    platformTotals[platform] < platformTotals[currentWinner] ? platform : currentWinner,
  );

  const fastestPlatform = PLATFORM_ORDER.reduce((fastest, platform) =>
    platformDelivery[platform].deliveryEtaMinutes < platformDelivery[fastest].deliveryEtaMinutes
      ? platform
      : fastest,
  );

  const highestTotal = Math.max(...PLATFORM_ORDER.map((platform) => platformTotals[platform]));

  return {
    winner,
    savings: highestTotal - platformTotals[winner],
    cartTotal: platformTotals[winner],
    fastestPlatform,
    platforms: PLATFORM_ORDER.map((platform) => ({
      name: platform,
      total: platformTotals[platform],
      deliveryFee: platformDelivery[platform].deliveryFee,
      deliveryEtaMinutes: platformDelivery[platform].deliveryEtaMinutes,
      isWinner: platform === winner,
      isFastest: platform === fastestPlatform,
    })),
    items: itemRows,
    isMockData: options.isMockData,
  };
}

export function mergePlatformDeliveryFromSearch(
  baseDelivery: Record<Platform, PlatformDeliveryConfig>,
  responses: QuickCommerceGroupSearchResponse[],
): Record<Platform, PlatformDeliveryConfig> {
  const merged = { ...baseDelivery };

  for (const response of responses) {
    for (const [platformName, products] of Object.entries(response.data.results)) {
      const platform = resolveQuickCommerceResultPlatform(platformName);

      if (!platform) {
        continue;
      }

      const product = products[0];
      const etaMinutes = parseSlaToMinutes(product?.platform?.sla);

      if (etaMinutes !== null) {
        merged[platform] = {
          ...merged[platform],
          deliveryEtaMinutes: etaMinutes,
        };
      }
    }
  }

  return merged;
}

function logMapperMatchDebug(
  searchTerm: string,
  candidateProducts: string[],
  matchedProducts: string[],
): void {
  if (!shouldUseQuickCommerceDebug()) {
    return;
  }

  mapperLogger.log(`requested item: ${searchTerm}`);
  mapperLogger.log(`candidate products: ${candidateProducts.join(' | ')}`);
  mapperLogger.log(`matched products: ${matchedProducts.join(' | ')}`);
}
