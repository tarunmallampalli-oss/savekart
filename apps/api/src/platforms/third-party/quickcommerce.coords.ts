/** Hyderabad Gachibowli — documented example for pincode 500081 */
export const HYDERABAD_PINCODE_COORDS: Record<string, { lat: number; lon: number }> = {
  '500081': { lat: 17.4484, lon: 78.3908 },
};

export function resolveQuickCommerceCoordinates(pincode: string): { lat: number; lon: number } {
  return HYDERABAD_PINCODE_COORDS[pincode] ?? HYDERABAD_PINCODE_COORDS['500081'];
}
