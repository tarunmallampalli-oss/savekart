import { NotImplementedException } from '@nestjs/common';

import { LivePlatformProvider } from './live-platform.provider';
import { LiveRetrievalService } from './live-retrieval/live-retrieval.service';

describe('LivePlatformProvider', () => {
  const provider = new LivePlatformProvider(new LiveRetrievalService());

  it('throws NotImplementedException when all third-party strategies are disabled', async () => {
    await expect(provider.getComparisonData('500081', ['milk'])).rejects.toThrow(
      NotImplementedException,
    );
    await expect(provider.getComparisonData('500081', ['milk'])).rejects.toThrow(
      'Live price comparison is not available for any platform',
    );
  });
});
