import { HttpException } from '@nestjs/common';

import { sanitizeProviderErrorMessage } from '../platforms/provider-error.utils';

export interface QuickCommerceDebugErrorResponse {
  ok: false;
  provider: 'QuickCommerce';
  status: number;
  message: string;
  url: string;
  apiKeyPresent: boolean;
}

export function isQuickCommerceDebugErrorResponse(
  value: unknown,
): value is QuickCommerceDebugErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'ok' in value &&
    (value as QuickCommerceDebugErrorResponse).ok === false &&
    (value as QuickCommerceDebugErrorResponse).provider === 'QuickCommerce'
  );
}

export function resolveQuickCommerceDebugHttpStatus(error: unknown): number {
  if (error instanceof HttpException) {
    return error.getStatus();
  }

  const message = error instanceof Error ? error.message : String(error);
  const statusMatch = message.match(/\bstatus\s+(\d{3})\b/i);

  if (statusMatch) {
    return Number.parseInt(statusMatch[1], 10);
  }

  if (/timed out|timeout/i.test(message)) {
    return 504;
  }

  return 502;
}

export function sanitizeQuickCommerceDebugUrl(url: string, apiKey?: string): string {
  let sanitized = url;

  if (apiKey?.trim()) {
    sanitized = sanitized.split(apiKey).join('[REDACTED]');
  }

  try {
    const parsed = new URL(sanitized);
    for (const key of [...parsed.searchParams.keys()]) {
      if (/api[_-]?key/i.test(key)) {
        parsed.searchParams.set(key, '[REDACTED]');
      }
    }
    return parsed.toString();
  } catch {
    return sanitizeProviderErrorMessage(sanitized);
  }
}

export function buildQuickCommerceDebugErrorResponse(options: {
  error: unknown;
  url: string;
  apiKey?: string;
}): QuickCommerceDebugErrorResponse {
  let message =
    options.error instanceof Error
      ? options.error.message || options.error.name
      : String(options.error);

  if (options.apiKey?.trim()) {
    message = message.split(options.apiKey).join('[REDACTED]');
  }

  message = sanitizeProviderErrorMessage(message);

  return {
    ok: false,
    provider: 'QuickCommerce',
    status: resolveQuickCommerceDebugHttpStatus(options.error),
    message: message || 'QuickCommerce debug search failed',
    url: sanitizeQuickCommerceDebugUrl(options.url, options.apiKey),
    apiKeyPresent: Boolean(options.apiKey?.trim()),
  };
}
