const HYDERABAD_PINCODE_PATTERN = /^500\d{3}$/;

export function isValidHyderabadPincode(pincode: string): boolean {
  return HYDERABAD_PINCODE_PATTERN.test(pincode.trim());
}

export function normalizeItemName(item: string): string {
  return item.trim().toLowerCase();
}
