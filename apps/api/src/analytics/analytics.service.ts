import { Injectable, Logger } from '@nestjs/common';
import type { AnalyticsOverview, RecentSearch } from '@savekart/shared';

import { PrismaService } from '../prisma/prisma.service';
import {
  calculateAverageSavings,
  calculateWinnerStats,
  countTopProducts,
  findMostPopularPincode,
  parseSearchItems,
  type SearchRecordInput,
} from './analytics.utils';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async recordSearch(input: SearchRecordInput): Promise<void> {
    try {
      await this.prisma.search.create({
        data: {
          pincode: input.pincode,
          items: input.items,
          winner: input.winner,
          cartTotal: input.cartTotal,
          savings: input.savings,
          fastestPlatform: input.fastestPlatform,
        },
      });
    } catch (error) {
      this.logger.error('Failed to record search analytics', error);
    }
  }

  async getOverview(): Promise<AnalyticsOverview> {
    const searches = await this.prisma.search.findMany({
      select: {
        items: true,
        winner: true,
        savings: true,
        pincode: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const lastSearch = searches[0];

    return {
      totalSearches: searches.length,
      topProducts: countTopProducts(searches),
      winnerStats: calculateWinnerStats(searches),
      averageSavings: calculateAverageSavings(searches),
      mostPopularPincode: findMostPopularPincode(searches),
      lastSearchAt: lastSearch ? lastSearch.createdAt.toISOString() : null,
    };
  }

  async getRecent(limit: number): Promise<RecentSearch[]> {
    const searches = await this.prisma.search.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        items: true,
        winner: true,
        savings: true,
        createdAt: true,
      },
    });

    return searches.map((search) => ({
      id: search.id,
      items: parseSearchItems(search.items),
      winner: search.winner,
      savings: search.savings,
      createdAt: search.createdAt.toISOString(),
    }));
  }
}
