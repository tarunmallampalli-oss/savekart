import { Injectable, Logger, NotImplementedException } from '@nestjs/common';

import { LiveRetrievalService } from '../live-retrieval/live-retrieval.service';
import type { ComparisonData, PlatformProvider } from '../platform-provider.interface';
import type { ZeptoQuoteResult, ZeptoSearchResult } from './zepto.types';

@Injectable()
export class ZeptoLiveProvider implements PlatformProvider {
  private readonly logger = new Logger(ZeptoLiveProvider.name);
  private pincode: string | null = null;

  constructor(private readonly liveRetrievalService: LiveRetrievalService) {}

  async getComparisonData(pincode: string, items: string[]): Promise<ComparisonData> {
    this.liveRetrievalService.assertPlatformSupported('Zepto');

    this.logger.log(
      `Zepto live quote requested pincode=${pincode} items=${JSON.stringify(items)}`,
    );

    await this.getQuotes(pincode, items);

    throw new NotImplementedException('Zepto live pricing is not implemented yet');
  }

  setLocation(pincode: string): void {
    this.pincode = pincode;
  }

  async searchItem(item: string): Promise<ZeptoSearchResult> {
    this.logger.debug(`Zepto searchItem requested item=${item} pincode=${this.pincode ?? 'unset'}`);

    return {
      item,
      status: 'not_implemented',
    };
  }

  parsePrice(_result: ZeptoSearchResult): number | null {
    return null;
  }

  async getQuotes(pincode: string, items: string[]): Promise<ZeptoQuoteResult> {
    this.setLocation(pincode);

    const searchResults: ZeptoSearchResult[] = [];

    for (const item of items) {
      const result = await this.searchItem(item);
      searchResults.push(result);
      this.parsePrice(result);
    }

    return {
      pincode,
      items: searchResults,
    };
  }
}
