"use client";

import { Heart } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useStore } from "./store-provider";

export function WatchButton({ productId }: { productId: string }) {
  const { isWatched, toggleWatched } = useStore();
  const watching = isWatched(productId);

  return (
    <GlassCard className="-mx-5">
      <button
        type="button"
        aria-pressed={watching}
        onClick={() => toggleWatched(productId)}
        className="label flex h-12 w-full items-center gap-2 px-5 text-ink transition-colors duration-300 ease-calm hover:bg-white/40 hover:text-ember"
      >
        <Heart className={`size-4 ${watching ? "fill-ember text-ember" : ""}`} strokeWidth={1.25} />
        {watching ? "On your watchlist" : "Add to watchlist"}
      </button>
    </GlassCard>
  );
}

// The heart on a product card's photo.
export function WatchHeart({ productId, label }: { productId: string; label: string }) {
  const { isWatched, toggleWatched } = useStore();
  const watching = isWatched(productId);

  return (
    <button
      type="button"
      aria-pressed={watching}
      aria-label={watching ? `Remove ${label} from your watchlist` : `Add ${label} to your watchlist`}
      onClick={() => toggleWatched(productId)}
      className="grid size-9 place-items-center rounded-full bg-cream/90 text-ink shadow-soft backdrop-blur-sm transition-transform duration-300 ease-calm hover:scale-110 active:scale-95"
    >
      <Heart className={`size-[1.05rem] transition-colors ${watching ? "fill-ember text-ember" : ""}`} strokeWidth={1.5} />
    </button>
  );
}
