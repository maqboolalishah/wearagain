"use server";

import { revalidatePath } from "next/cache";
import { data } from "@/lib/data";
import { bidSchema, firstError } from "@/lib/schemas";
import type { Auction, PublicBid } from "@/lib/types";

export interface AuctionState {
  auction: Auction;
  bids: PublicBid[];
  myTopBid: number | null;
}

export async function getAuctionState(auctionId: string): Promise<AuctionState | null> {
  const [auction, bids, myTopBid] = await Promise.all([data.getAuction(auctionId), data.listBids(auctionId, 25), data.myTopBid(auctionId)]);
  return auction ? { auction, bids, myTopBid } : null;
}

// The client only proposes an amount. The database decides whether it stands.
export async function placeBid(input: { auctionId: string; amount: number; acceptTerms: boolean }): Promise<{ error: string } | AuctionState> {
  const parsed = bidSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  const viewer = await data.getViewer();
  if (!viewer) return { error: "Please sign in to bid." };
  if (!viewer.auctionTermsAcceptedAt) {
    if (!input.acceptTerms) return { error: "Please accept the auction terms to place your first bid." };
    const accepted = await data.acceptAuctionTerms();
    if (!accepted.ok) return { error: accepted.error };
  }
  const result = await data.placeBid(parsed.data.auctionId, parsed.data.amount);
  if (!result.ok) return { error: result.error };
  revalidatePath("/auctions");
  return (await getAuctionState(parsed.data.auctionId)) ?? { error: "This auction no longer exists." };
}

export async function buyNow(auctionId: string): Promise<{ error: string } | { orderId: string }> {
  const viewer = await data.getViewer();
  if (!viewer) return { error: "Please sign in first." };
  const result = await data.buyNowAuction(auctionId);
  if (!result.ok) return { error: result.error };
  revalidatePath("/auctions");
  return result.data;
}
