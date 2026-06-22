import { formatProviderError, sanitizeProviderErrorMessage } from './provider-error.utils';

describe('provider-error.utils', () => {
  it('redacts API keys from error messages', () => {
    const message = 'Request failed with key 8ed9d8f8-4764-4141-9ac7-caedd4153523';
    expect(sanitizeProviderErrorMessage(message)).toBe('Request failed with key [redacted]');
  });

  it('formats unknown errors safely', () => {
    expect(formatProviderError(new Error('QuickCommerce API request timed out'))).toBe(
      'QuickCommerce API request timed out',
    );
  });
});
