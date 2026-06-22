import { Platform, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type ProductSeed = {
  slug: string;
  displayName: string;
  category: string;
};

const PRODUCTS: ProductSeed[] = [
  { slug: 'milk', displayName: 'Milk 1L', category: 'Dairy' },
  { slug: 'bread', displayName: 'Bread', category: 'Bakery' },
  { slug: 'eggs', displayName: 'Eggs 6 pcs', category: 'Dairy' },
  { slug: 'rice', displayName: 'Rice 1kg', category: 'Staples' },
  { slug: 'cooking_oil', displayName: 'Cooking Oil 1L', category: 'Staples' },
  { slug: 'sugar', displayName: 'Sugar 1kg', category: 'Staples' },
  { slug: 'salt', displayName: 'Salt 1kg', category: 'Staples' },
  { slug: 'atta', displayName: 'Atta 5kg', category: 'Staples' },
  { slug: 'dal', displayName: 'Toor Dal 1kg', category: 'Staples' },
  { slug: 'tea', displayName: 'Tea 500g', category: 'Beverages' },
  { slug: 'coffee', displayName: 'Coffee 200g', category: 'Beverages' },
  { slug: 'curd', displayName: 'Curd 500g', category: 'Dairy' },
  { slug: 'paneer', displayName: 'Paneer 200g', category: 'Dairy' },
  { slug: 'butter', displayName: 'Butter 100g', category: 'Dairy' },
  { slug: 'cheese', displayName: 'Cheese 200g', category: 'Dairy' },
  { slug: 'tomato', displayName: 'Tomato 1kg', category: 'Vegetables' },
  { slug: 'onion', displayName: 'Onion 1kg', category: 'Vegetables' },
  { slug: 'potato', displayName: 'Potato 1kg', category: 'Vegetables' },
  { slug: 'banana', displayName: 'Banana 1 dozen', category: 'Fruits' },
  { slug: 'apple', displayName: 'Apple 1kg', category: 'Fruits' },
];

const PRICES: Record<string, Record<Platform, number>> = {
  milk: { Zepto: 70, Instamart: 71, Blinkit: 72 },
  bread: { Zepto: 40, Instamart: 42, Blinkit: 46 },
  eggs: { Zepto: 85, Instamart: 87, Blinkit: 90 },
  rice: { Zepto: 185, Instamart: 188, Blinkit: 192 },
  cooking_oil: { Zepto: 437, Instamart: 442, Blinkit: 446 },
  sugar: { Zepto: 45, Instamart: 43, Blinkit: 48 },
  salt: { Zepto: 22, Instamart: 24, Blinkit: 20 },
  atta: { Zepto: 280, Instamart: 275, Blinkit: 285 },
  dal: { Zepto: 120, Instamart: 118, Blinkit: 125 },
  tea: { Zepto: 180, Instamart: 175, Blinkit: 185 },
  coffee: { Zepto: 350, Instamart: 340, Blinkit: 365 },
  curd: { Zepto: 35, Instamart: 36, Blinkit: 34 },
  paneer: { Zepto: 90, Instamart: 88, Blinkit: 95 },
  butter: { Zepto: 55, Instamart: 52, Blinkit: 58 },
  cheese: { Zepto: 120, Instamart: 115, Blinkit: 125 },
  tomato: { Zepto: 40, Instamart: 38, Blinkit: 42 },
  onion: { Zepto: 35, Instamart: 32, Blinkit: 38 },
  potato: { Zepto: 30, Instamart: 28, Blinkit: 33 },
  banana: { Zepto: 50, Instamart: 48, Blinkit: 52 },
  apple: { Zepto: 180, Instamart: 170, Blinkit: 190 },
};

const PLATFORM_CONFIG = [
  { platform: Platform.Zepto, deliveryFee: 15, deliveryEtaMinutes: 12 },
  { platform: Platform.Instamart, deliveryFee: 15, deliveryEtaMinutes: 15 },
  { platform: Platform.Blinkit, deliveryFee: 10, deliveryEtaMinutes: 10 },
] as const;

async function main() {
  for (const product of PRODUCTS) {
    const savedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        displayName: product.displayName,
        category: product.category,
        isActive: true,
      },
      create: {
        slug: product.slug,
        displayName: product.displayName,
        category: product.category,
        isActive: true,
      },
    });

    const productPrices = PRICES[product.slug];

    for (const [platform, price] of Object.entries(productPrices) as [Platform, number][]) {
      await prisma.platformPrice.upsert({
        where: {
          productId_platform: {
            productId: savedProduct.id,
            platform,
          },
        },
        update: { price },
        create: {
          productId: savedProduct.id,
          platform,
          price,
        },
      });
    }
  }

  for (const config of PLATFORM_CONFIG) {
    await prisma.platformConfig.upsert({
      where: { platform: config.platform },
      update: {
        deliveryFee: config.deliveryFee,
        deliveryEtaMinutes: config.deliveryEtaMinutes,
      },
      create: {
        platform: config.platform,
        deliveryFee: config.deliveryFee,
        deliveryEtaMinutes: config.deliveryEtaMinutes,
      },
    });
  }

  console.log(`Seeded ${PRODUCTS.length} products across ${PLATFORM_CONFIG.length} platforms.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
