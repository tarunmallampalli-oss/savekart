import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { resolveItemSlug } from '../compare/item-aliases';
import {
  createQuickCommerceClientConfig,
  QuickCommerceClient,
} from '../platforms/third-party/quickcommerce.client';
import { resolveQuickCommerceCoordinates } from '../platforms/third-party/quickcommerce.coords';
import type { QuickCommerceSearchDebugSummary } from '../platforms/third-party/quickcommerce-debug.utils';
import { buildQuickCommerceMatchDebugResult } from '../platforms/third-party/quickcommerce.mapper';
import type { QuickCommerceMatchDebugResult } from '../platforms/third-party/quickcommerce.mapper';

@Injectable()
export class QuickCommerceDebugService {
  private readonly client: QuickCommerceClient;

  constructor() {
    this.client = new QuickCommerceClient(createQuickCommerceClientConfig());
  }

  async search(query: string, pincode: string): Promise<QuickCommerceSearchDebugSummary> {
    const normalizedQuery = query?.trim();
    const normalizedPincode = pincode?.trim();

    if (!normalizedQuery) {
      throw new BadRequestException('Query parameter q is required');
    }

    if (!normalizedPincode) {
      throw new BadRequestException('Query parameter pincode is required');
    }

    const coordinates = resolveQuickCommerceCoordinates(normalizedPincode);

    return this.client.searchProductsDebugSummary({
      query: normalizedQuery,
      pincode: normalizedPincode,
      lat: coordinates.lat,
      lon: coordinates.lon,
    });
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
