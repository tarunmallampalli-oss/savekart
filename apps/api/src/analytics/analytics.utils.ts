import { PLATFORMS } from '@savekart/shared';

import { normalizeItemTerm } from '../compare/item-aliases';

export interface SearchRecordInput {
  pincode: string;
  items: string[];
  winner: string;
  cartTotal: number;
  savings: number;
  fastestPlatform: string | null;
}

export interface SearchRow {
  items: unknown;
  winner: string;
  savings: number;
  pincode: string;
  createdAt: Date;
}

export function parseSearchItems(items: unknown): string[] {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.filter((item): item is string => typeof item === 'string');
}

export function countTopProducts(searches: SearchRow[], limit = 10) {
  const counts = new Map<string, number>();

  for (const search of searches) {
    for (const item of parseSearchItems(search.items)) {
      const name = normalizeItemTerm(item);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name))
    .slice(0, limit);
}

export function calculateWinnerStats(searches: SearchRow[]) {
  const wins = new Map<string, number>();

  for (const platform of PLATFORMS) {
    wins.set(platform, 0);
  }

  for (const search of searches) {
    const current = wins.get(search.winner) ?? 0;
    wins.set(search.winner, current + 1);
  }

  const total = searches.length;
  const stats: Record<string, { wins: number; percentage: number }> = {};

  for (const platform of PLATFORMS) {
    const platformWins = wins.get(platform) ?? 0;
    stats[platform] = {
      wins: platformWins,
      percentage: total === 0 ? 0 : Math.round((platformWins / total) * 100),
    };
  }

  for (const [platform, platformWins] of wins.entries()) {
    if (!stats[platform]) {
      stats[platform] = {
        wins: platformWins,
        percentage: total === 0 ? 0 : Math.round((platformWins / total) * 100),
      };
    }
  }

  return stats;
}

export function calculateAverageSavings(searches: SearchRow[]): number {
  if (searches.length === 0) {
    return 0;
  }

  const totalSavings = searches.reduce((sum, search) => sum + search.savings, 0);
  return Math.round(totalSavings / searches.length);
}

export function findMostPopularPincode(searches: SearchRow[]): string | null {
  if (searches.length === 0) {
    return null;
  }

  const counts = new Map<string, number>();

  for (const search of searches) {
    counts.set(search.pincode, (counts.get(search.pincode) ?? 0) + 1);
  }

  return [...counts.entries()].sort(
    (left, right) => right[1] - left[1] || left[0].localeCompare(right[0]),
  )[0][0];
}
