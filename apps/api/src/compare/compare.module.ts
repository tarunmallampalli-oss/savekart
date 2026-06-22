import { Module } from '@nestjs/common';

import { AnalyticsModule } from '../analytics/analytics.module';
import { PlatformsModule } from '../platforms/platforms.module';
import { CompareController } from './compare.controller';
import { CompareService } from './compare.service';

@Module({
  imports: [AnalyticsModule, PlatformsModule],
  controllers: [CompareController],
  providers: [CompareService],
})
export class CompareModule {}
