import { Injectable } from '@nestjs/common';
import type { ProductSearchResponse } from '@savekart/shared';

import { getAliasesBySlug, normalizeItemTerm } from '../compare/item-aliases';
import { PrismaService } from '../prisma/prisma.service';

const MAX_RESULTS = 10;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: string): Promise<ProductSearchResponse> {
    const normalizedQuery = normalizeItemTerm(query);

    if (!normalizedQuery) {
      return { products: [] };
    }

    const products = await this.prisma.product.findMany({
      where: { isActive: true },
      orderBy: { displayName: 'asc' },
      select: {
        slug: true,
        displayName: true,
        category: true,
      },
    });

    const aliasesBySlug = getAliasesBySlug();
    const scored: { product: (typeof products)[number]; score: number }[] = [];

    for (const product of products) {
      const terms = [
        product.slug,
        product.slug.replace(/_/g, ' '),
        product.displayName,
        ...(aliasesBySlug[product.slug] ?? []),
      ].map(normalizeItemTerm);

      let score: number | null = null;

      for (const term of terms) {
        if (term.startsWith(normalizedQuery)) {
          score = score === null ? 0 : Math.min(score, 0);
        } else if (term.includes(normalizedQuery)) {
          score = score === null ? 1 : Math.min(score, 1);
        }
      }

      if (score !== null) {
        scored.push({ product, score });
      }
    }

    scored.sort((left, right) => {
      if (left.score !== right.score) {
        return left.score - right.score;
      }

      return left.product.displayName.localeCompare(right.product.displayName);
    });

    return {
      products: scored.slice(0, MAX_RESULTS).map(({ product }) => product),
    };
  }
}
