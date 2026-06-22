import { Injectable } from '@nestjs/common';

import { LiveRetrievalService } from './live-retrieval/live-retrieval.service';
import type { ComparisonData, PlatformProvider } from './platform-provider.interface';

@Injectable()
export class LivePlatformProvider implements PlatformProvider {
  constructor(private readonly liveRetrievalService: LiveRetrievalService) {}

  async getComparisonData(_pincode: string, _items: string[]): Promise<ComparisonData> {
    this.liveRetrievalService.assertComparisonSupported();
    throw new Error('Live platform comparison is not implemented');
  }
}
