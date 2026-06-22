export interface ProductSearchResult {
  slug: string;
  displayName: string;
  category: string | null;
}

export interface ProductSearchResponse {
  products: ProductSearchResult[];
}
