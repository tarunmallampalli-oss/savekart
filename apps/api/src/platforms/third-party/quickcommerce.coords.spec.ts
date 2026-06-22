import { resolveQuickCommerceCoordinates } from './quickcommerce.coords';

describe('quickcommerce.coords', () => {
  it('uses Hyderabad coordinates for pincode 500081', () => {
    expect(resolveQuickCommerceCoordinates('500081')).toEqual({
      lat: 17.4484,
      lon: 78.3908,
    });
  });

  it('falls back to default Hyderabad coordinates for unknown pincodes', () => {
    expect(resolveQuickCommerceCoordinates('500032')).toEqual({
      lat: 17.4484,
      lon: 78.3908,
    });
  });
});
