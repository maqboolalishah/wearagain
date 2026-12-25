"use client";

import { Heart, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBag } from "@/lib/bag";
import { Button } from "@/components/ui/button";
import { glassPanel } from "@/components/ui/glass";
import { useStore } from "./store-provider";

const perks = [
  { icon: Truck, text: "Insured delivery, 3 to 5 days" },
  { icon: RotateCcw, text: "3-day returns if not as described" },
  { icon: ShieldCheck, text: "Full refund if ever not authentic" },
];

export function BuyBox({ productId, price, available, label }: { productId: string; price: number; available: boolean; label: string }) {
  const { ids, add } = useBag();
  const { money, setBagOpen, isWatched, toggleWatched } = useStore();
  const inBag = ids.includes(productId);
  const watching = isWatched(productId);
  const cta = useRef<HTMLDivElement>(null);
  const [ctaHidden, setCtaHidden] = useState(false);

  // The phone buy bar appears once the main button has scrolled up out of view.
  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      setCtaHidden(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function buy() {
    add(productId);
    setBagOpen(true);
  }

  const buyLabel = !available ? "Sold" : inBag ? "In your bag · View" : "Add to bag";

  return (
    <>
      <div className={`p-6 ${glassPanel}`}>
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="label">Price</p>
            <p className="mt-2 text-4xl font-medium leading-none tracking-[-0.03em] tabular-nums md:text-5xl">{money(price)}</p>
          </div>
          {available ? (
            <span className="mb-1 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-ember-wash px-3 py-1.5 text-[0.6875rem] font-medium text-ember">
              <span className="live-dot" aria-hidden /> One pair only
            </span>
          ) : (
            <span className="mb-1 rounded-full bg-ink/5 px-3 py-1.5 text-[0.6875rem] font-medium text-ink-soft">Sold out</span>
          )}
        </div>

        <div ref={cta} className="mt-6 flex gap-3">
          <Button size="lg" className="flex-1 rounded-full! hover:bg-ember!" disabled={!available} onClick={buy}>
            {buyLabel}
          </Button>
          <button
            type="button"
            aria-pressed={watching}
            aria-label={watching ? `Remove ${label} from your watchlist` : `Add ${label} to your watchlist`}
            onClick={() => toggleWatched(productId)}
            className={`grid size-13 shrink-0 place-items-center rounded-full border transition-[color,background-color,border-color,transform] duration-300 ease-calm active:scale-95 ${
              watching ? "border-ember bg-ember-wash text-ember" : "border-ink/15 bg-white/35 text-ink hover:border-ember hover:text-ember lg:in-data-[tone=dark]:bg-white/10"
            }`}
          >
            <Heart className={`size-5 ${watching ? "fill-ember" : ""}`} strokeWidth={1.5} />
          </button>
        </div>

        <ul className="mt-6 grid gap-3 border-t border-ink/8 pt-5">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-ink-soft">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-ember">
                <Icon className="size-4" strokeWidth={1.5} aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      {/* Phones: a compact bar pinned to the bottom once the main button is out of view. */}
      <div
        aria-hidden={!ctaHidden}
        inert={!ctaHidden}
        className={`fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-full border border-white/70 bg-white/80 p-2 pl-5 shadow-lift backdrop-blur-xl transition-[transform,opacity] duration-500 ease-calm lg:hidden ${
          ctaHidden ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+1rem)] opacity-0"
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-ink-soft">{label}</p>
          <p className="text-base font-medium tabular-nums">{money(price)}</p>
        </div>
        <Button size="md" className="rounded-full! hover:bg-ember!" disabled={!available} onClick={buy}>
          {available ? (inBag ? "View bag" : "Add to bag") : "Sold"}
        </Button>
      </div>
    </>
  );
}
