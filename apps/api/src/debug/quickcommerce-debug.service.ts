import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';

import { resolveItemSlug } from '../compare/item-aliases';
import {
  createQuickCommerceClientConfig,
  QuickCommerceClient,
} from '../platforms/third-party/quickcommerce.client';
import { resolveQuickCommerceCoordinates } from '../platforms/third-party/quickcommerce.coords';
import {
  buildQuickCommerceSearchRequestSummary,
  type QuickCommerceSearchDebugSummary,
} from '../platforms/third-party/quickcommerce-debug.utils';
import { buildQuickCommerceMatchDebugResult } from '../platforms/third-party/quickcommerce.mapper';
import type { QuickCommerceMatchDebugResult } from '../platforms/third-party/quickcommerce.mapper';
import type { QuickCommerceClientConfig } from '../platforms/third-party/quickcommerce.types';

import {
  buildQuickCommerceDebugErrorResponse,
  type QuickCommerceDebugErrorResponse,
} from './quickcommerce-debug.error.utils';

@Injectable()
export class QuickCommerceDebugService {
  private readonly logger = new Logger(QuickCommerceDebugService.name);
  private readonly client: QuickCommerceClient;
  private readonly config: QuickCommerceClientConfig;

  constructor() {
    this.config = createQuickCommerceClientConfig();
    this.client = new QuickCommerceClient(this.config);
  }

  async search(
    query: string,
    pincode: string,
  ): Promise<QuickCommerceSearchDebugSummary | QuickCommerceDebugErrorResponse> {
    const normalizedQuery = query?.trim();
    const normalizedPincode = pincode?.trim();

    if (!normalizedQuery) {
      throw new BadRequestException('Query parameter q is required');
    }

    if (!normalizedPincode) {
      throw new BadRequestException('Query parameter pincode is required');
    }

    const coordinates = resolveQuickCommerceCoordinates(normalizedPincode);
    const requestSummary = buildQuickCommerceSearchRequestSummary(this.config.baseUrl, {
      query: normalizedQuery,
      pincode: normalizedPincode,
      lat: coordinates.lat,
      lon: coordinates.lon,
    });

    try {
      return await this.client.searchProductsDebugSummary({
        query: normalizedQuery,
        pincode: normalizedPincode,
        lat: coordinates.lat,
        lon: coordinates.lon,
      });
    } catch (error) {
      this.logger.error(
        `QuickCommerce debug search failed query=${normalizedQuery} pincode=${normalizedPincode}`,
        error instanceof Error ? error.stack : String(error),
      );

      return buildQuickCommerceDebugErrorResponse({
        error,
        url: requestSummary.url,
        apiKey: this.config.apiKey,
      });
    }
  }

  async match(query: string, pincode: string): Promise<QuickCommerceMatchDebugResult> {
    const normalizedQuery = query?.trim();
    const normalizedPincode = pincode?.trim();

    if (!normalizedQuery) {
      throw new BadRequestException('Query parameter q is required');
    }

    if (!normalizedPincode) {
      throw new BadRequestException('Query parameter pincode is required');
    }

    const slug = resolveItemSlug(normalizedQuery);

    if (!slug) {
      throw new NotFoundException(`Unsupported item: ${normalizedQuery}`);
    }

    const coordinates = resolveQuickCommerceCoordinates(normalizedPincode);
    const response = await this.client.searchProducts({
      query: normalizedQuery,
      pincode: normalizedPincode,
      lat: coordinates.lat,
      lon: coordinates.lon,
    });

    return buildQuickCommerceMatchDebugResult(slug, normalizedQuery, response);
  }
}
