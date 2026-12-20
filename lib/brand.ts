// Set at build time by next.config.ts when files exist in /public/brand and /public/models.
export const brand = {
  logo: process.env.NEXT_PUBLIC_BRAND_LOGO || null,
  icon: process.env.NEXT_PUBLIC_BRAND_ICON || "/icon.svg",
  heroModel: process.env.NEXT_PUBLIC_HERO_MODEL || null,
};
