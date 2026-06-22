import { Module } from '@nestjs/common';

import { ZeptoLiveProvider } from './live/zepto-live.provider';
import { LiveRetrievalService } from './live-retrieval/live-retrieval.service';
import { LivePlatformProvider } from './live-platform.provider';
import { MockPlatformProvider } from './mock-platform.provider';
import type { PlatformProvider } from './platform-provider.interface';
import { PLATFORM_PROVIDER } from './platform-provider.token';
import {
  resolvePlatformProviderSelection,
  selectPlatformProvider,
} from './platform-provider.utils';
import { createResilientPlatformProvider } from './resilient-platform.provider';
import { ThirdPartyQuickCommerceProvider } from './third-party/quickcommerce.provider';

@Module({
  providers: [
    LiveRetrievalService,
    MockPlatformProvider,
    ThirdPartyQuickCommerceProvider,
    LivePlatformProvider,
    ZeptoLiveProvider,
    {
      provide: PLATFORM_PROVIDER,
      useFactory: (
        mockProvider: MockPlatformProvider,
        thirdPartyProvider: ThirdPartyQuickCommerceProvider,
        liveProvider: LivePlatformProvider,
        zeptoLiveProvider: ZeptoLiveProvider,
      ): PlatformProvider => {
        const selection = resolvePlatformProviderSelection();

        if (selection === 'third-party') {
          return createResilientPlatformProvider(thirdPartyProvider, mockProvider);
        }

        return selectPlatformProvider<PlatformProvider>({
          mock: mockProvider,
          thirdParty: thirdPartyProvider,
          zeptoLive: zeptoLiveProvider,
          liveGeneric: liveProvider,
        });
      },
      inject: [
        MockPlatformProvider,
        ThirdPartyQuickCommerceProvider,
        LivePlatformProvider,
        ZeptoLiveProvider,
      ],
    },
  ],
  exports: [PLATFORM_PROVIDER],
})
export class PlatformsModule {}
