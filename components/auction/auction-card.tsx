"use client";

import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { useStore } from "@/components/store/store-provider";
import type { Auction } from "@/lib/types";
import { Countdown, usePhase } from "./countdown";

export function AuctionCard({ auction, lot }: { auction: Auction; lot: number }) {
  const { money } = useStore();
  const phase = usePhase(auction);
  const p = auction.product;
  const price = auction.currentPrice ?? auction.startPrice;
  const label = phase === "ended" ? (auction.bidCount ? "Hammer price" : "Unsold") : auction.currentPrice ? "Current bid" : "Opening bid";

  return (
    <Link href={`/shop/${p.slug}`} className="group grid overflow-hidden border border-line bg-cream transition-shadow duration-500 hover:shadow-lift sm:grid-cols-[1.1fr_1fr]">
      <div className="relative aspect-[4/3] bg-paper sm:aspect-auto sm:min-h-72">
        <ProductImage src={p.images[0]?.src} alt={p.images[0]?.alt ?? p.model} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 ease-calm group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <p className="label">Lot {String(lot).padStart(2, "0")}</p>
          {phase === "live" ? (
            <span className="flex items-center gap-2 text-[0.625rem] font-medium uppercase tracking-[0.2em] text-ember">
              <span className="live-dot" /> Live
            </span>
          ) : (
            <span className="text-[0.625rem] font-medium uppercase tracking-[0.2em] text-mute">{phase === "upcoming" ? "Upcoming" : phase === "ended" ? "Closed" : ""}</span>
          )}
        </div>
        <p className="mt-4 text-xs text-ink-soft">{p.brand}</p>
        <h3 className="mt-1 text-2xl leading-tight">
          {p.model} <span className="italic text-ink-soft">{p.colorway}</span>
        </h3>
        <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
          <div>
            <dt className="label">{label}</dt>
            <dd className="mt-1.5 whitespace-nowrap text-xl sm:text-2xl">{money(price)}</dd>
          </div>
          <div>
            <dt className="label">{phase === "upcoming" ? "Opens in" : phase === "ended" ? "Status" : "Closes in"}</dt>
            <dd className="mt-1.5 text-xl sm:text-2xl">
              <Countdown auction={auction} bare />
            </dd>
          </div>
        </dl>
        <p className="mt-4 flex justify-between text-xs text-ink-soft">
          <span>
            {auction.bidCount} {auction.bidCount === 1 ? "bid" : "bids"}
          </span>
          {auction.hasReserve ? <span>{auction.reserveMet ? "Reserve met" : "Reserve not met"}</span> : <span>No reserve</span>}
        </p>
      </div>
    </Link>
  );
}
