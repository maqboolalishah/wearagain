// The one place that decides demo vs live. Add the keys in .env and the store goes live.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

export const config = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  supabase: { url: supabaseUrl, publishableKey: supabaseKey },
  isLive: Boolean(supabaseUrl && supabaseKey),
  cloudinary: { cloudName, enabled: Boolean(cloudName) },
  googleAuth: process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === "true",
  // Bidding (the Vault) is switched off while the store starts with fixed-price thrift pairs.
  // Set NEXT_PUBLIC_AUCTIONS_ENABLED=true to bring it back; nothing else needs to change.
  auctionsEnabled: process.env.NEXT_PUBLIC_AUCTIONS_ENABLED === "true",
} as const;

export const isDemo = !config.isLive;
