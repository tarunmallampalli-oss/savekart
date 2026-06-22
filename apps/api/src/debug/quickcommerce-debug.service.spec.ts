import { QuickCommerceClient } from '../platforms/third-party/quickcommerce.client';
import { QuickCommerceDebugService } from './quickcommerce-debug.service';

jest.mock('../platforms/third-party/quickcommerce.client', () => {
  const actual = jest.requireActual('../platforms/third-party/quickcommerce.client');

  return {
    ...actual,
    QuickCommerceClient: jest.fn(),
  };
});

describe('QuickCommerceDebugService search errors', () => {
  const requestUrl =
    'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&lat=17.4484&lon=78.3908&platforms=BlinkIt%2CZepto%2CSwiggy&pincode=500081';

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.QUICKCOMMERCE_API_KEY = 'test-quickcommerce-key';
    process.env.QUICKCOMMERCE_USE_REAL_API = 'true';
  });

  afterEach(() => {
    delete process.env.QUICKCOMMERCE_API_KEY;
    delete process.env.QUICKCOMMERCE_USE_REAL_API;
  });

  it('returns sanitized debug error response when the client throws', async () => {
    jest.mocked(QuickCommerceClient).mockImplementation(
      () =>
        ({
          searchProductsDebugSummary: jest
            .fn()
            .mockRejectedValue(new Error('QuickCommerce API request failed with status 403')),
        }) as unknown as QuickCommerceClient,
    );

    const service = new QuickCommerceDebugService();
    const result = await service.search('milk', '500081');

    expect(result).toMatchObject({
      ok: false,
      provider: 'QuickCommerce',
      status: 403,
      message: 'QuickCommerce API request failed with status 403',
      apiKeyPresent: true,
    });
    expect('url' in result && result.url).toBe(requestUrl);
    expect(JSON.stringify(result)).not.toContain('test-quickcommerce-key');
  });
});
