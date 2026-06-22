import type { CompareResponse, ProductSearchResult } from '@savekart/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class CompareApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'CompareApiError';
  }
}

function parseErrorMessage(body: unknown): string {
  if (!body || typeof body !== 'object') {
    return 'Something went wrong. Please try again.';
  }

  const message = (body as { message?: string | string[] }).message;

  if (Array.isArray(message)) {
    return message.join(', ');
  }

  if (typeof message === 'string') {
    return message;
  }

  return 'Something went wrong. Please try again.';
}

function getUserFriendlyMessage(status: number, message: string): string {
  if (status === 422) {
    return 'Only Hyderabad pincodes starting with 500 are supported.';
  }

  if (status === 404) {
    return message;
  }

  if (status === 400) {
    return message || 'Please check your pincode and grocery items.';
  }

  return message;
}

export async function comparePrices(
  pincode: string,
  items: string[],
): Promise<CompareResponse> {
  const response = await fetch(`${API_BASE_URL}/api/compare`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pincode, items }),
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const message = getUserFriendlyMessage(response.status, parseErrorMessage(body));
    throw new CompareApiError(response.status, message);
  }

  return response.json() as Promise<CompareResponse>;
}

export async function searchProducts(query: string): Promise<ProductSearchResult[]> {
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`${API_BASE_URL}/api/products/search?${params}`);

  if (!response.ok) {
    return [];
  }

  const body = (await response.json()) as { products: ProductSearchResult[] };
  return body.products;
}
