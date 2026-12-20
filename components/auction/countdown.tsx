"use client";

import { auctionPhase } from "@/lib/auction";
import type { Auction } from "@/lib/types";
import { useNow } from "@/lib/use-now";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${pad(h)}h ${pad(m)}m`;
  return `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}

type Timing = Pick<Auction, "status" | "startsAt" | "endsAt">;

export function Countdown({ auction, className = "", bare = false }: { auction: Timing; className?: string; bare?: boolean }) {
  const now = useNow();
  if (now === null) return <span className={`tabular-nums opacity-0 ${className}`}>00:00:00</span>;
  const phase = auctionPhase(auction, now);
  if (phase === "ended") return <span className={className}>Ended</span>;
  if (phase === "cancelled") return <span className={className}>Withdrawn</span>;
  const target = phase === "upcoming" ? auction.startsAt : auction.endsAt;
  const remaining = Date.parse(target) - now;
  const urgent = phase === "live" && remaining < 5 * 60_000;
  return (
    <span className={`whitespace-nowrap tabular-nums ${urgent ? "text-alert" : ""} ${className}`} aria-live={urgent ? "polite" : "off"}>
      {phase === "upcoming" && !bare ? "Opens in " : ""}
      {formatRemaining(remaining)}
    </span>
  );
}

// The live phase on the client, re-evaluated every second.
export function usePhase(auction: Timing) {
  const now = useNow();
  return now === null ? null : auctionPhase(auction, now);
}
