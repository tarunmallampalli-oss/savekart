import { Controller, Get, Query } from '@nestjs/common';
import type { ProductSearchResponse } from '@savekart/shared';

import { ProductSearchQueryDto } from './dto/product-search-query.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('search')
  async search(@Query() query: ProductSearchQueryDto): Promise<ProductSearchResponse> {
    return this.productsService.search(query.q);
  }
}
