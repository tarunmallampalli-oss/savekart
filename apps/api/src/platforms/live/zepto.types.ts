export interface ZeptoSearchResult {
  item: string;
  status: 'not_implemented';
}

export interface ZeptoQuoteResult {
  pincode: string;
  items: ZeptoSearchResult[];
}
