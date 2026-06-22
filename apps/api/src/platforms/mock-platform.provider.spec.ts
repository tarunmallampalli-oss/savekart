import { NotFoundException } from '@nestjs/common';
import { Platform } from '@prisma/client';

import { MockPlatformProvider } from './mock-platform.provider';

describe('MockPlatformProvider', () => {
  const prismaMock = {
    product: {
      findMany: jest.fn(),
    },
    platformConfig: {
      findMany: jest.fn(),
    },
  };

  const provider = new MockPlatformProvider(prismaMock as never);

  beforeEach(() => {
    jest.clearAllMocks();
    prismaMock.platformConfig.findMany.mockResolvedValue([
      { platform: Platform.Zepto, deliveryFee: { toNumber: () => 15 }, deliveryEtaMinutes: 12 },
      { platform: Platform.Instamart, deliveryFee: { toNumber: () => 15 }, deliveryEtaMinutes: 15 },
      { platform: Platform.Blinkit, deliveryFee: { toNumber: () => 10 }, deliveryEtaMinutes: 10 },
    ]);
  });

  it('returns comparison data from seeded catalog prices', async () => {
    prismaMock.product.findMany.mockResolvedValue([
      {
        slug: 'milk',
        displayName: 'Milk 1L',
        prices: [
          { platform: Platform.Zepto, price: { toNumber: () => 70 } },
          { platform: Platform.Instamart, price: { toNumber: () => 71 } },
          { platform: Platform.Blinkit, price: { toNumber: () => 72 } },
        ],
      },
      {
        slug: 'bread',
        displayName: 'Bread',
        prices: [
          { platform: Platform.Zepto, price: { toNumber: () => 40 } },
          { platform: Platform.Instamart, price: { toNumber: () => 42 } },
          { platform: Platform.Blinkit, price: { toNumber: () => 46 } },
        ],
      },
    ]);

    const result = await provider.getComparisonData('500081', ['milk', 'bread']);

    expect(result.winner).toBe('Zepto');
    expect(result.cartTotal).toBe(125);
    expect(result.savings).toBe(3);
    expect(result.fastestPlatform).toBe('Blinkit');
    expect(result.isMockData).toBe(true);
    expect(result.items).toHaveLength(2);
  });

  it('throws for unsupported items', async () => {
    await expect(provider.getComparisonData('500081', ['pizza'])).rejects.toThrow(
      NotFoundException,
    );
  });
});
