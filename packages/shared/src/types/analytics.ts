export interface TopProductStat {
  name: string;
  count: number;
}

export interface WinnerPlatformStat {
  wins: number;
  percentage: number;
}

export interface AnalyticsOverview {
  totalSearches: number;
  topProducts: TopProductStat[];
  winnerStats: Record<string, WinnerPlatformStat>;
  averageSavings: number;
  mostPopularPincode: string | null;
  lastSearchAt: string | null;
}

export interface RecentSearch {
  id: string;
  items: string[];
  winner: string;
  savings: number;
  createdAt: string;
}
