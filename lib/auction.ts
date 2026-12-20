import type { Auction, AuctionPhase } from "./types";

// The visible phase comes from the clock, so "Ended" shows exactly at ends_at
// even before the closing job has run.
export function auctionPhase(a: Pick<Auction, "status" | "startsAt" | "endsAt">, now = Date.now()): AuctionPhase {
  if (a.status === "cancelled") return "cancelled";
  if (a.status === "ended" || now >= Date.parse(a.endsAt)) return "ended";
  if (now < Date.parse(a.startsAt)) return "upcoming";
  return "live";
}

export function minimumNextBid(a: Pick<Auction, "currentPrice" | "startPrice" | "minIncrement">): number {
  return a.currentPrice === null ? a.startPrice : a.currentPrice + a.minIncrement;
}

// Buy Now disappears once bidding passes the buy-now price.
export function buyNowAvailable(a: Pick<Auction, "buyNowPrice" | "currentPrice">): boolean {
  return a.buyNowPrice !== null && (a.currentPrice ?? 0) < a.buyNowPrice;
}

// "ayesha@example.com" -> "a•••a". Mirrors mask_alias() in the database.
export function maskAlias(source: string): string {
  const s = source.split("@")[0].replace(/[^a-zA-Z0-9]/g, "") || "bidder";
  return `${s[0].toLowerCase()}•••${s[s.length - 1].toLowerCase()}`;
}
