import { Test, TestingModule } from '@nestjs/testing';

import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  const prismaMock = {
    search: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get(AnalyticsService);
    jest.clearAllMocks();
  });

  describe('getOverview', () => {
    it('returns total searches and aggregated metrics', async () => {
      prismaMock.search.findMany.mockResolvedValue([
        {
          pincode: '500081',
          items: ['milk', 'bread'],
          winner: 'Zepto',
          savings: 10,
          createdAt: new Date('2026-06-22T12:00:00.000Z'),
        },
        {
          pincode: '500081',
          items: ['milk', 'eggs'],
          winner: 'Instamart',
          savings: 14,
          createdAt: new Date('2026-06-22T11:00:00.000Z'),
        },
      ]);

      await expect(service.getOverview()).resolves.toEqual({
        totalSearches: 2,
        topProducts: [
          { name: 'milk', count: 2 },
          { name: 'bread', count: 1 },
          { name: 'eggs', count: 1 },
        ],
        winnerStats: {
          Zepto: { wins: 1, percentage: 50 },
          Blinkit: { wins: 0, percentage: 0 },
          Instamart: { wins: 1, percentage: 50 },
        },
        averageSavings: 12,
        mostPopularPincode: '500081',
        lastSearchAt: '2026-06-22T12:00:00.000Z',
      });
    });
  });

  describe('getRecent', () => {
    it('returns recent searches newest first', async () => {
      prismaMock.search.findMany.mockResolvedValue([
        {
          id: 'search-1',
          items: ['milk', 'bread', 'eggs'],
          winner: 'Zepto',
          savings: 8,
          createdAt: new Date('2026-06-22T12:00:00.000Z'),
        },
      ]);

      await expect(service.getRecent(20)).resolves.toEqual([
        {
          id: 'search-1',
          items: ['milk', 'bread', 'eggs'],
          winner: 'Zepto',
          savings: 8,
          createdAt: '2026-06-22T12:00:00.000Z',
        },
      ]);

      expect(prismaMock.search.findMany).toHaveBeenCalledWith({
        take: 20,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          items: true,
          winner: true,
          savings: true,
          createdAt: true,
        },
      });
    });
  });

  describe('recordSearch', () => {
    it('persists a search record', async () => {
      prismaMock.search.create.mockResolvedValue({ id: 'search-1' });

      await service.recordSearch({
        pincode: '500081',
        items: ['milk', 'bread'],
        winner: 'Zepto',
        cartTotal: 210,
        savings: 8,
        fastestPlatform: 'Blinkit',
      });

      expect(prismaMock.search.create).toHaveBeenCalledWith({
        data: {
          pincode: '500081',
          items: ['milk', 'bread'],
          winner: 'Zepto',
          cartTotal: 210,
          savings: 8,
          fastestPlatform: 'Blinkit',
        },
      });
    });

    it('does not throw when persistence fails', async () => {
      prismaMock.search.create.mockRejectedValue(new Error('db down'));

      await expect(
        service.recordSearch({
          pincode: '500081',
          items: ['milk'],
          winner: 'Zepto',
          cartTotal: 85,
          savings: 5,
          fastestPlatform: 'Blinkit',
        }),
      ).resolves.toBeUndefined();
    });
  });
});
