import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AnalyticsService } from './analytics.service';
import { AnalyticsOverviewDto, RecentSearchDto } from './dto/analytics-response.dto';
import { RecentSearchesQueryDto } from './dto/recent-searches-query.dto';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  @ApiOperation({ summary: 'Get aggregated search analytics' })
  @ApiOkResponse({ type: AnalyticsOverviewDto })
  async getOverview(): Promise<AnalyticsOverviewDto> {
    return this.analyticsService.getOverview();
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent search history' })
  @ApiOkResponse({ type: RecentSearchDto, isArray: true })
  async getRecent(@Query() query: RecentSearchesQueryDto): Promise<RecentSearchDto[]> {
    return this.analyticsService.getRecent(query.limit);
  }
}
