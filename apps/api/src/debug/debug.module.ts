import { Module } from '@nestjs/common';

import { ProviderDiagnosticsService } from '../platforms/provider-diagnostics.service';
import { SecurityModule } from '../security/security.module';
import { DebugController } from './debug.controller';
import { QuickCommerceDebugService } from './quickcommerce-debug.service';

@Module({
  imports: [SecurityModule],
  controllers: [DebugController],
  providers: [ProviderDiagnosticsService, QuickCommerceDebugService],
})
export class DebugModule {}
