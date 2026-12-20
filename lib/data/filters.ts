import type { ShopFilters } from "../types";
import type { ShopItem } from "./source";

// The price a shopper sees: fixed price, or the current/starting bid.
export function displayPrice(item: ShopItem): number {
  if (item.auction) return item.auction.currentPrice ?? item.auction.startPrice;
  return item.product.price ?? 0;
}

// The catalogue is small (one of each pair), so filtering in memory is simplest
// and behaves the same in demo and live mode.
export function applyFilters(items: ShopItem[], f: ShopFilters = {}): ShopItem[] {
  const result = items.filter(({ product: p }) => {
    if (f.brand?.length && !f.brand.includes(p.brand)) return false;
    if (f.size && ![p.sizeEu, p.sizeUk, p.sizeUs].includes(f.size)) return false;
    if (f.condition?.length && !f.condition.includes(p.condition)) return false;
    if (f.type && p.saleType !== f.type) return false;
    return true;
  });
  const priced = result.filter((item) => {
    const price = displayPrice(item);
    return (f.min === undefined || price >= f.min) && (f.max === undefined || price <= f.max);
  });
  const sort = f.sort ?? "newest";
  return priced.sort((a, b) => {
    if (sort === "price_asc") return displayPrice(a) - displayPrice(b);
    if (sort === "price_desc") return displayPrice(b) - displayPrice(a);
    return Date.parse(b.product.createdAt) - Date.parse(a.product.createdAt);
  });
}
