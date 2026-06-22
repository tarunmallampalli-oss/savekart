import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Platform } from '@prisma/client';

import { PrismaService } from '../../prisma/prisma.service';
import { ThirdPartyQuickCommerceProvider } from './quickcommerce.provider';

describe('ThirdPartyQuickCommerceProvider', () => {
  let provider: ThirdPartyQuickCommerceProvider;
  const originalQuickCommerceUseRealApi = process.env.QUICKCOMMERCE_USE_REAL_API;

  const prismaMock = {
    platformConfig: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    process.env.QUICKCOMMERCE_USE_REAL_API = 'false';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThirdPartyQuickCommerceProvider,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    provider = module.get(ThirdPartyQuickCommerceProvider);
    jest.clearAllMocks();

    prismaMock.platformConfig.findMany.mockResolvedValue([
      { platform: Platform.Blinkit, deliveryFee: { toNumber: () => 10 }, deliveryEtaMinutes: 10 },
      { platform: Platform.Zepto, deliveryFee: { toNumber: () => 15 }, deliveryEtaMinutes: 12 },
      { platform: Platform.Instamart, deliveryFee: { toNumber: () => 15 }, deliveryEtaMinutes: 15 },
    ]);
  });

  afterEach(() => {
    process.env.QUICKCOMMERCE_USE_REAL_API = originalQuickCommerceUseRealApi;
  });

  it('returns ComparisonData from fixture responses without calling real APIs', async () => {
    const searchSpy = jest.spyOn(provider, 'searchProducts');

    const comparison = await provider.getComparisonData('500081', ['milk', 'bread', 'eggs']);

    expect(searchSpy).toHaveBeenCalledTimes(3);
    expect(searchSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        pincode: '500081',
        lat: 17.4484,
        lon: 78.3908,
      }),
    );
    expect(comparison.winner).toBe('Zepto');
    expect(comparison.isMockData).toBe(false);
    expect(comparison.items).toHaveLength(3);
  });

  it('rejects unsupported items', async () => {
    await expect(provider.getComparisonData('500081', ['unknown-item'])).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('exposes mapResponse for mapped cart items', () => {
    const comparison = provider.mapResponse(
      [
        {
          slug: 'milk',
          displayName: 'Amul Taaza Toned Milk',
          prices: { Blinkit: 72, Zepto: 70, Instamart: 71 },
        },
      ],
      {
        Blinkit: { deliveryFee: 10, deliveryEtaMinutes: 10 },
        Zepto: { deliveryFee: 15, deliveryEtaMinutes: 12 },
        Instamart: { deliveryFee: 15, deliveryEtaMinutes: 15 },
      },
      { isMockData: false },
    );

    expect(comparison.winner).toBe('Blinkit');
    expect(comparison.cartTotal).toBe(82);
  });
});
