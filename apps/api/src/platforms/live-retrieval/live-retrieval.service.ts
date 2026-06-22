import { Injectable } from '@nestjs/common';
import type { LiveRetrievalConfig, Platform } from '@savekart/shared';
import { PLATFORMS } from '@savekart/shared';

import {
  assertAllPlatformsLiveRetrievalSupported,
  assertLiveRetrievalSupported,
  DEFAULT_LIVE_RETRIEVAL_CONFIGS,
} from './live-retrieval.utils';

@Injectable()
export class LiveRetrievalService {
  private readonly configs: LiveRetrievalConfig[];

  constructor() {
    this.configs = DEFAULT_LIVE_RETRIEVAL_CONFIGS;
  }

  getAllConfigs(): LiveRetrievalConfig[] {
    return [...this.configs];
  }

  getConfig(platform: Platform): LiveRetrievalConfig {
    const config = this.configs.find((entry) => entry.platform === platform);

    if (!config) {
      return {
        platform,
        strategy: 'NOT_AVAILABLE',
        enabled: false,
        notes: 'No live retrieval configuration found',
      };
    }

    return config;
  }

  assertPlatformSupported(platform: Platform): void {
    assertLiveRetrievalSupported(this.getConfig(platform));
  }

  assertComparisonSupported(platforms: readonly Platform[] = PLATFORMS): void {
    assertAllPlatformsLiveRetrievalSupported(this.configs, platforms);
  }
}
