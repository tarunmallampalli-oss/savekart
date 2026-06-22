const API_KEY_PATTERN = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const API_KEY_HEADER_PATTERN = /x-api-key[:\s]+[^\s,]+/gi;

export function sanitizeProviderErrorMessage(message: string): string {
  return message
    .replace(API_KEY_PATTERN, '[redacted]')
    .replace(API_KEY_HEADER_PATTERN, 'x-api-key: [redacted]')
    .trim();
}

export function formatProviderError(error: unknown): string {
  if (error instanceof Error) {
    return sanitizeProviderErrorMessage(error.message || error.name);
  }

  if (typeof error === 'string') {
    return sanitizeProviderErrorMessage(error);
  }

  return 'Unknown provider error';
}
