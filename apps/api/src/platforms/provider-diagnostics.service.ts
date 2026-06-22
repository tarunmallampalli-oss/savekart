import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

import {
  formatProviderDiagnosticsBanner,
  getProviderDiagnostics,
  getQuickCommerceApiKeyStartupWarning,
  type ProviderDiagnostics,
} from './provider-diagnostics.utils';

@Injectable()
export class ProviderDiagnosticsService implements OnModuleInit {
  private readonly logger = new Logger(ProviderDiagnosticsService.name);

  onModuleInit(): void {
    const diagnostics = this.getDiagnostics();
    this.logger.log(formatProviderDiagnosticsBanner(diagnostics));

    const warning = getQuickCommerceApiKeyStartupWarning();
    if (warning) {
      this.logger.warn(warning);
    }
  }

  getDiagnostics(): ProviderDiagnostics {
    return getProviderDiagnostics();
  }
}
