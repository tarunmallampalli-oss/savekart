import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';

import { AnalyticsModule } from './analytics/analytics.module';
import { CacheModule } from './cache/cache.module';
import { CompareModule } from './compare/compare.module';
import { DebugModule } from './debug/debug.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { name: 'compare', ttl: 60_000, limit: 20 },
      { name: 'debug', ttl: 60_000, limit: 10 },
    ]),
    PrismaModule,
    CacheModule,
    CompareModule,
    ProductsModule,
    AnalyticsModule,
    DebugModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
