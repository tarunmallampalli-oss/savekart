import { Injectable, NotFoundException } from '@nestjs/common';
import type { Platform } from '@savekart/shared';

import { PLATFORM_ORDER, resolveItemSlug } from '../../compare/item-aliases';
import { PrismaService } from '../../prisma/prisma.service';
import type { ComparisonData, PlatformProvider } from '../platform-provider.interface';
import {
  createQuickCommerceClientConfig,
  QuickCommerceClient,
} from './quickcommerce.client';
import {
  buildQuickCommerceMatchDebugResult,
  mapResponse,
  mapSearchResponseToCartItem,
  mergePlatformDeliveryFromSearch,
  type MappedCartItem,
  type PlatformDeliveryConfig,
} from './quickcommerce.mapper';
import { resolveQuickCommerceCoordinates } from './quickcommerce.coords';
import type { QuickCommerceGroupSearchResponse } from './quickcommerce.types';

@Injectable()
export class ThirdPartyQuickCommerceProvider implements PlatformProvider {
  private readonly client: QuickCommerceClient;

  constructor(private readonly prisma: PrismaService) {
    this.client = new QuickCommerceClient(createQuickCommerceClientConfig());
  }

  async getComparisonData(pincode: string, items: string[]): Promise<ComparisonData> {
    const resolvedItems = this.resolveItems(items);
    const coordinates = this.resolveCoordinates(pincode);
    const searchResponses: QuickCommerceGroupSearchResponse[] = [];
    const cartItems: MappedCartItem[] = [];

    for (const { slug, searchTerm } of resolvedItems) {
      const response = await this.searchProducts({
        query: searchTerm,
        pincode,
        lat: coordinates.lat,
        lon: coordinates.lon,
      });

      searchResponses.push(response);

      const cartItem = this.mapSearchResponseOrThrow(slug, searchTerm, response);
      cartItems.push(cartItem);
    }

    const baseDelivery = await this.getPlatformDelivery();
    const platformDelivery = mergePlatformDeliveryFromSearch(baseDelivery, searchResponses);

    return this.mapResponse(cartItems, platformDelivery, { isMockData: false });
  }

  async searchProducts(params: {
    query: string;
    pincode: string;
    lat: number;
    lon: number;
  }): Promise<QuickCommerceGroupSearchResponse> {
    return this.client.searchProducts(params);
  }

  mapResponse(
    cartItems: MappedCartItem[],
    platformDelivery: Record<Platform, PlatformDeliveryConfig>,
    options: { isMockData: boolean },
  ): ComparisonData {
    return mapResponse(cartItems, platformDelivery, options);
  }

  private mapSearchResponseOrThrow(
    slug: string,
    searchTerm: string,
    response: QuickCommerceGroupSearchResponse,
  ): MappedCartItem {
    const cartItem = mapSearchResponseToCartItem(slug, searchTerm, response);

    if (cartItem) {
      return cartItem;
    }

    const matchDebug = buildQuickCommerceMatchDebugResult(slug, searchTerm, response);
    const missingPlatforms = PLATFORM_ORDER.filter((platform) => !matchDebug.selectedProducts[platform]);

    throw new NotFoundException(
      `No QuickCommerce prices found for item: ${searchTerm}${
        missingPlatforms.length > 0 ? ` (missing platforms: ${missingPlatforms.join(', ')})` : ''
      }`,
    );
  }

  private resolveItems(items: string[]) {
    return items.map((item) => {
      const slug = resolveItemSlug(item);

      if (!slug) {
        throw new NotFoundException(`Unsupported item: ${item}`);
      }

      return { slug, searchTerm: item };
    });
  }

  private resolveCoordinates(pincode: string): { lat: number; lon: number } {
    return resolveQuickCommerceCoordinates(pincode);
  }

  private async getPlatformDelivery(): Promise<Record<Platform, PlatformDeliveryConfig>> {
    const configs = await this.prisma.platformConfig.findMany();
    const delivery = {} as Record<Platform, PlatformDeliveryConfig>;

    for (const config of configs) {
      delivery[config.platform as Platform] = {
        deliveryFee: config.deliveryFee.toNumber(),
        deliveryEtaMinutes: config.deliveryEtaMinutes,
      };
    }

    for (const platform of PLATFORM_ORDER) {
      if (!delivery[platform]) {
        throw new NotFoundException(`Missing platform config for: ${platform}`);
      }
    }

    return delivery;
  }
}
