import { NotImplementedException } from '@nestjs/common';

import { LiveRetrievalService } from '../live-retrieval/live-retrieval.service';
import { buildLiveRetrievalUnavailableMessage } from '../live-retrieval/live-retrieval.utils';
import { ZeptoLiveProvider } from './zepto-live.provider';

describe('ZeptoLiveProvider', () => {
  const liveRetrievalService = new LiveRetrievalService();
  const provider = new ZeptoLiveProvider(liveRetrievalService);

  it('throws a clear NOT_AVAILABLE message before connector work', async () => {
    const zeptoConfig = liveRetrievalService.getConfig('Zepto');
    const logSpy = jest.spyOn(provider['logger'], 'log').mockImplementation();

    await expect(provider.getComparisonData('500081', ['milk', 'bread'])).rejects.toThrow(
      NotImplementedException,
    );
    await expect(provider.getComparisonData('500081', ['milk'])).rejects.toThrow(
      buildLiveRetrievalUnavailableMessage(zeptoConfig),
    );

    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it('runs the quote connector skeleton via getQuotes', async () => {
    const setLocationSpy = jest.spyOn(provider, 'setLocation');
    const searchItemSpy = jest.spyOn(provider, 'searchItem');
    const parsePriceSpy = jest.spyOn(provider, 'parsePrice');

    await expect(provider.getQuotes('500081', ['milk', 'eggs'])).resolves.toEqual({
      pincode: '500081',
      items: [
        { item: 'milk', status: 'not_implemented' },
        { item: 'eggs', status: 'not_implemented' },
      ],
    });

    expect(setLocationSpy).toHaveBeenCalledWith('500081');
    expect(searchItemSpy).toHaveBeenCalledTimes(2);
    expect(parsePriceSpy).toHaveBeenCalledTimes(2);
    expect(provider.parsePrice({ item: 'milk', status: 'not_implemented' })).toBeNull();
  });
});
