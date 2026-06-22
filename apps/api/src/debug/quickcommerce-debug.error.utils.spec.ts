import { BadRequestException } from '@nestjs/common';

import {
  buildQuickCommerceDebugErrorResponse,
  resolveQuickCommerceDebugHttpStatus,
  sanitizeQuickCommerceDebugUrl,
} from './quickcommerce-debug.error.utils';

describe('quickcommerce-debug.error.utils', () => {
  const apiKey = 'secret-api-key-12345';
  const requestUrl =
    'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&lat=17.4484&lon=78.3908&platforms=BlinkIt%2CZepto%2CSwiggy&pincode=500081';

  it('maps provider status codes from error messages', () => {
    expect(
      resolveQuickCommerceDebugHttpStatus(new Error('QuickCommerce API request failed with status 401')),
    ).toBe(401);
    expect(
      resolveQuickCommerceDebugHttpStatus(new Error('QuickCommerce API request timed out after 10000ms')),
    ).toBe(504);
    expect(resolveQuickCommerceDebugHttpStatus(new Error('fetch failed'))).toBe(502);
    expect(resolveQuickCommerceDebugHttpStatus(new BadRequestException('bad'))).toBe(400);
  });

  it('redacts api keys from urls and messages', () => {
    const urlWithKey = `${requestUrl}&api_key=${apiKey}`;
    const sanitizedUrl = sanitizeQuickCommerceDebugUrl(urlWithKey, apiKey);

    expect(sanitizedUrl).not.toContain(apiKey);
    expect(sanitizedUrl).toContain('api_key=%5BREDACTED%5D');

    const response = buildQuickCommerceDebugErrorResponse({
      error: new Error(`Request failed with key ${apiKey}`),
      url: urlWithKey,
      apiKey,
    });

    expect(response).toEqual({
      ok: false,
      provider: 'QuickCommerce',
      status: 502,
      message: 'Request failed with key [REDACTED]',
      url: sanitizedUrl,
      apiKeyPresent: true,
    });
    expect(JSON.stringify(response)).not.toContain(apiKey);
  });

  it('reports apiKeyPresent false when key is missing', () => {
    const response = buildQuickCommerceDebugErrorResponse({
      error: new Error('fetch failed'),
      url: requestUrl,
    });

    expect(response.apiKeyPresent).toBe(false);
  });
});
