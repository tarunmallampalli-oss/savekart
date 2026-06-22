import type { Platform } from '@savekart/shared';

/**
 * Maps normalized search terms to canonical product slugs.
 * Normalization: trim + lowercase.
 */
export const ITEM_ALIASES: Record<string, string> = {
  // Milk
  milk: 'milk',
  'amul milk': 'milk',
  'milk 1l': 'milk',

  // Bread
  bread: 'bread',
  'brown bread': 'bread',
  'white bread': 'bread',

  // Eggs
  eggs: 'eggs',
  egg: 'eggs',
  'eggs 6 pcs': 'eggs',

  // Rice
  rice: 'rice',
  'sona masoori rice': 'rice',
  'rice 1kg': 'rice',

  // Cooking oil
  'cooking oil': 'cooking_oil',
  cooking_oil: 'cooking_oil',
  'cooking-oil': 'cooking_oil',
  oil: 'cooking_oil',
  'sunflower oil': 'cooking_oil',

  // Sugar
  sugar: 'sugar',
  'white sugar': 'sugar',

  // Salt
  salt: 'salt',
  'table salt': 'salt',

  // Atta
  atta: 'atta',
  'wheat atta': 'atta',
  'aashirvaad atta': 'atta',

  // Dal
  dal: 'dal',
  'toor dal': 'dal',
  'moong dal': 'dal',

  // Tea
  tea: 'tea',
  'tea powder': 'tea',
  'red label tea': 'tea',

  // Coffee
  coffee: 'coffee',
  'instant coffee': 'coffee',
  'nescafe coffee': 'coffee',

  // Curd
  curd: 'curd',
  dahi: 'curd',
  yogurt: 'curd',

  // Paneer
  paneer: 'paneer',
  'fresh paneer': 'paneer',

  // Butter
  butter: 'butter',
  'amul butter': 'butter',

  // Cheese
  cheese: 'cheese',
  'cheese slices': 'cheese',
  'amul cheese': 'cheese',

  // Tomato
  tomato: 'tomato',
  tomatoes: 'tomato',

  // Onion
  onion: 'onion',
  onions: 'onion',

  // Potato
  potato: 'potato',
  potatoes: 'potato',

  // Banana
  banana: 'banana',
  bananas: 'banana',

  // Apple
  apple: 'apple',
  apples: 'apple',
};

export const PLATFORM_ORDER: Platform[] = ['Zepto', 'Instamart', 'Blinkit'];

export function normalizeItemTerm(item: string): string {
  return item.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function resolveItemSlug(item: string): string | null {
  return ITEM_ALIASES[normalizeItemTerm(item)] ?? null;
}

export function getAliasesBySlug(): Record<string, string[]> {
  const bySlug: Record<string, string[]> = {};

  for (const [alias, slug] of Object.entries(ITEM_ALIASES)) {
    if (!bySlug[slug]) {
      bySlug[slug] = [];
    }

    bySlug[slug].push(alias);
  }

  return bySlug;
}
