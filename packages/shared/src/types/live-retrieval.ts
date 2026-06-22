import type { Platform } from './platform';

export const LIVE_RETRIEVAL_STRATEGIES = [
  'OFFICIAL_API',
  'THIRD_PARTY_API',
  'BROWSER_AUTOMATION',
  'MANUAL_IMPORT',
  'NOT_AVAILABLE',
] as const;

export type LiveRetrievalStrategy = (typeof LIVE_RETRIEVAL_STRATEGIES)[number];

export interface LiveRetrievalConfig {
  platform: Platform;
  strategy: LiveRetrievalStrategy;
  enabled: boolean;
  notes?: string;
}
