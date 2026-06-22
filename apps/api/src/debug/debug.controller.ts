import { Controller, Delete, Get, Query, Res, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';

import { CacheService } from '../cache/cache.service';
import { ProviderDiagnosticsService } from '../platforms/provider-diagnostics.service';
import { AdminDebugGuard } from '../security/admin-debug.guard';
import { isQuickCommerceDebugErrorResponse } from './quickcommerce-debug.error.utils';
import { QuickCommerceDebugService } from './quickcommerce-debug.service';

@Controller('debug')
@UseGuards(AdminDebugGuard, ThrottlerGuard)
@Throttle({ debug: { limit: 10, ttl: 60_000 } })
export class DebugController {
  constructor(
    private readonly providerDiagnosticsService: ProviderDiagnosticsService,
    private readonly quickCommerceDebugService: QuickCommerceDebugService,
    private readonly cacheService: CacheService,
  ) {}

  @Get('provider')
  getProviderDiagnostics() {
    return this.providerDiagnosticsService.getDiagnostics();
  }

  @Get('quickcommerce/search')
  async getQuickCommerceSearch(
    @Query('q') query: string,
    @Query('pincode') pincode: string,
    @Res() res: Response,
  ) {
    const result = await this.quickCommerceDebugService.search(query, pincode);

    if (isQuickCommerceDebugErrorResponse(result)) {
      return res.status(result.status).json(result);
    }

    return res.status(200).json(result);
  }

  @Get('quickcommerce/match')
  getQuickCommerceMatch(
    @Query('q') query: string,
    @Query('pincode') pincode: string,
  ) {
    return this.quickCommerceDebugService.match(query, pincode);
  }

  @Get('cache/stats')
  getCacheStats() {
    return this.cacheService.getStats();
  }

  @Delete('cache')
  async clearCache() {
    const deleted = await this.cacheService.clearCompareCache();
    return { deleted };
  }
}
