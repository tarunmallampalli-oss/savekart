import { Injectable, NotFoundException } from '@nestjs/common';
import { Platform as PrismaPlatform } from '@prisma/client';
import type { Platform } from '@savekart/shared';

import { PLATFORM_ORDER, resolveItemSlug } from '../compare/item-aliases';
import { PrismaService } from '../prisma/prisma.service';
import type { ComparisonData, PlatformProvider } from './platform-provider.interface';

interface CatalogItem {
  slug: string;
  name: string;
  prices: Record<Platform, number>;
}

@Injectable()
export class MockPlatformProvider implements PlatformProvider {
  constructor(private readonly prisma: PrismaService) {}

  async getComparisonData(_pincode: string, items: string[]): Promise<ComparisonData> {
    const catalogItems = await this.resolveCatalogItems(items);
    const itemRows = catalogItems.map((catalogItem) => this.buildItemRow(catalogItem));
    const platformDelivery = await this.getPlatformDelivery();

    const platformTotals = this.calculatePlatformTotals(catalogItems, platformDelivery);
    const winner = this.findWinner(platformTotals);
    const fastestPlatform = this.findFastestPlatform(platformDelivery);
    const highestTotal = Math.max(...PLATFORM_ORDER.map((platform) => platformTotals[platform]));
    const cartTotal = platformTotals[winner];
    const savings = highestTotal - cartTotal;

    const platforms = PLATFORM_ORDER.map((platform) => ({
      name: platform,
      total: platformTotals[platform],
      deliveryFee: platformDelivery[platform].deliveryFee,
      deliveryEtaMinutes: platformDelivery[platform].deliveryEtaMinutes,
      isWinner: platform === winner,
      isFastest: platform === fastestPlatform,
    }));

    return {
      winner,
      savings,
      cartTotal,
      fastestPlatform,
      platforms,
      items: itemRows,
      isMockData: true,
    };
  }

  private async resolveCatalogItems(items: string[]): Promise<CatalogItem[]> {
    const resolvedItems = items.map((item) => {
      const slug = resolveItemSlug(item);

      if (!slug) {
        throw new NotFoundException(`Unsupported item: ${item}`);
      }

      return { item, slug };
    });

    const slugs = [...new Set(resolvedItems.map((entry) => entry.slug))];

    const products = await this.prisma.product.findMany({
      where: {
        slug: { in: slugs },
        isActive: true,
      },
      include: {
        prices: true,
      },
    });

    const productsBySlug = new Map(products.map((product) => [product.slug, product]));

    return resolvedItems.map(({ item, slug }) => {
      const product = productsBySlug.get(slug);

      if (!product) {
        throw new NotFoundException(`Unsupported item: ${item}`);
      }

      return {
        slug: product.slug,
        name: product.displayName,
        prices: this.buildPricesRecord(product.prices),
      };
    });
  }

  private buildPricesRecord(
    prices: { platform: PrismaPlatform; price: { toNumber(): number } }[],
  ): Record<Platform, number> {
    const record = {} as Record<Platform, number>;

    for (const entry of prices) {
      record[entry.platform as Platform] = entry.price.toNumber();
    }

    for (const platform of PLATFORM_ORDER) {
      if (record[platform] === undefined) {
        throw new NotFoundException(`Missing price for platform: ${platform}`);
      }
    }

    return record;
  }

  private async getPlatformDelivery(): Promise<
    Record<Platform, { deliveryFee: number; deliveryEtaMinutes: number }>
  > {
    const configs = await this.prisma.platformConfig.findMany();
    const delivery = {} as Record<Platform, { deliveryFee: number; deliveryEtaMinutes: number }>;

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

  private buildItemRow(catalogItem: CatalogItem) {
    const cheapestPlatform = PLATFORM_ORDER.reduce((cheapest, platform) =>
      catalogItem.prices[platform] < catalogItem.prices[cheapest] ? platform : cheapest,
    );

    return {
      name: catalogItem.name,
      slug: catalogItem.slug,
      prices: catalogItem.prices,
      cheapestPlatform,
    };
  }

  private calculatePlatformTotals(
    catalogItems: CatalogItem[],
    platformDelivery: Record<Platform, { deliveryFee: number; deliveryEtaMinutes: number }>,
  ): Record<Platform, number> {
    const totals = {} as Record<Platform, number>;

    for (const platform of PLATFORM_ORDER) {
      const itemsSubtotal = catalogItems.reduce(
        (sum, item) => sum + item.prices[platform],
        0,
      );
      totals[platform] = itemsSubtotal + platformDelivery[platform].deliveryFee;
    }

    return totals;
  }

  private findWinner(platformTotals: Record<Platform, number>): Platform {
    return PLATFORM_ORDER.reduce((winner, platform) =>
      platformTotals[platform] < platformTotals[winner] ? platform : winner,
    );
  }

  private findFastestPlatform(
    platformDelivery: Record<Platform, { deliveryFee: number; deliveryEtaMinutes: number }>,
  ): Platform {
    return PLATFORM_ORDER.reduce((fastest, platform) =>
      platformDelivery[platform].deliveryEtaMinutes <
      platformDelivery[fastest].deliveryEtaMinutes
        ? platform
        : fastest,
    );
  }
}
