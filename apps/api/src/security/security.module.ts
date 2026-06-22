import { Module } from '@nestjs/common';

import { AdminDebugGuard } from './admin-debug.guard';

@Module({
  providers: [AdminDebugGuard],
  exports: [AdminDebugGuard],
})
export class SecurityModule {}
