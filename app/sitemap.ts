import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
import { data } from "@/lib/data";

// Rebuilt on each request so new pairs appear without a redeploy.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/auctions", "/sell", "/about", "/authenticity", "/faq", "/shipping-returns", "/terms", "/privacy"];
  const [products, auctions] = await Promise.all([data.listProducts(), data.listAuctions()]);
  const slugs = new Set([...products.map((i) => i.product.slug), ...auctions.map((a) => a.product.slug)]);
  return [
    ...pages.map((p) => ({ url: `${config.siteUrl}${p}`, changeFrequency: "daily" as const, priority: p ? 0.7 : 1 })),
    ...[...slugs].map((slug) => ({ url: `${config.siteUrl}/shop/${slug}`, changeFrequency: "hourly" as const, priority: 0.8 })),
  ];
}
