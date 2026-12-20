import "server-only";
import { config } from "../config";
import { mock } from "./mock";
import type { DataSource, ShopItem } from "./source";
import { live } from "./supabase";

const off = { ok: false as const, error: "Bidding is not available right now." };
const fixedPrice = (items: ShopItem[]) => items.filter((i) => !i.auction && i.product.saleType === "buy_now");

// While bidding is switched off, auction lots disappear from every store page,
// and bid actions are refused. Admin screens still see everything.
function withoutAuctions(source: DataSource): DataSource {
  return {
    ...source,
    listProducts: async (filters) => fixedPrice(await source.listProducts(filters)),
    getProductBySlug: async (slug) => {
      const item = await source.getProductBySlug(slug);
      return item && fixedPrice([item]).length ? item : null;
    },
    listRelated: async (product, limit) => fixedPrice(await source.listRelated(product, limit + 4)).slice(0, limit),
    listWatchlist: async () => fixedPrice(await source.listWatchlist()),
    listAuctions: async () => [],
    getAuction: async () => null,
    listBids: async () => [],
    listMyBids: async () => [],
    placeBid: async () => off,
    buyNowAuction: async () => off,
  };
}

// The single switch between demo data and the live database.
// Add the Supabase keys to .env and every page, action and admin screen uses the real database.
const source: DataSource = config.isLive ? live : mock;
export const data: DataSource = config.auctionsEnabled ? source : withoutAuctions(source);
export type { ShopItem } from "./source";
