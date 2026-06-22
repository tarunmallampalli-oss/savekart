import { getProductOfferPrice, parsePriceValue } from './quickcommerce-price.utils';

describe('quickcommerce-price.utils', () => {
  it('ignores zero offer_price and reads string price values', () => {
    expect(
      getProductOfferPrice({
        id: 'sw-1',
        name: 'Daily Health Toned Milk',
        available: true,
        offer_price: 0,
        price: '32',
      }),
    ).toBe(32);
  });

  it('reads nested variant prices', () => {
    expect(
      getProductOfferPrice({
        id: 'sw-2',
        name: 'Toned Milk',
        available: true,
        variants: [{ offer_price: 31 }],
      }),
    ).toBe(31);
  });

  it('prefers the lowest offer-like price when multiple price fields exist', () => {
    expect(
      getProductOfferPrice({
        id: 'sw-4',
        name: 'Toned Milk',
        available: true,
        offer_price: '116',
        mrp: '128',
        variants: [{ offer_price: 30 }],
      }),
    ).toBe(30);
  });

  it('returns null when no positive price is present', () => {
    expect(
      getProductOfferPrice({
        id: 'sw-3',
        name: 'Toned Milk',
        available: true,
        offer_price: 0,
        price: 0,
      }),
    ).toBeNull();
  });

  it('parses currency formatted strings', () => {
    expect(parsePriceValue('₹ 30')).toBe(30);
  });
});
