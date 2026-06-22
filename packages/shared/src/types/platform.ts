export const PLATFORMS = ['Zepto', 'Blinkit', 'Instamart'] as const;

export type Platform = (typeof PLATFORMS)[number];
