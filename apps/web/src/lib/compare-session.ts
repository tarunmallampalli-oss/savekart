import type { CompareResponse } from '@savekart/shared';

import type { CompareItem } from '@/lib/compare-items';

const COMPARE_SESSION_KEY = 'savekart:compare-result';

export interface StoredCompareResult {
  pincode: string;
  items: CompareItem[];
  response: CompareResponse;
}

export function saveCompareResult(data: StoredCompareResult): void {
  sessionStorage.setItem(COMPARE_SESSION_KEY, JSON.stringify(data));
}

export function loadCompareResult(): StoredCompareResult | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = sessionStorage.getItem(COMPARE_SESSION_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as StoredCompareResult;
  } catch {
    return null;
  }
}

export function clearCompareResult(): void {
  sessionStorage.removeItem(COMPARE_SESSION_KEY);
}
