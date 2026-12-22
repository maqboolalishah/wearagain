"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Countdown, usePhase } from "@/components/auction/countdown";
import { ProductImage } from "@/components/product-image";
import { glass } from "@/components/ui/glass";
import type { ShopItem } from "@/lib/data/source";
import { CONDITIONS } from "@/lib/types";
import { useStore } from "./store-provider";
import { WatchHeart } from "./watch-button";

// Subtle 3D tilt and light sheen on hover. Pure CSS transforms, mouse only.
function useTilt() {
  const ref = useRef<HTMLDivElement>(null);
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
    el.style.setProperty("--sx", `${x * 100}%`);
    el.style.setProperty("--sy", `${y * 100}%`);
  }
  function onLeave() {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  }
  return { ref, onPointerMove: onMove, onPointerLeave: onLeave };
}

// On phones (one card per row) the card crossing the middle of the viewport gets the frame,
// so the pair in focus is highlighted as you scroll.
function useInFocus() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mobile = matchMedia("(max-width: 639px)");
    let io: IntersectionObserver | null = null;
    function setup() {
      io?.disconnect();
      io = null;
      setActive(false);
      if (!mobile.matches) return;
      io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: "-50% 0px -50% 0px" });
      io.observe(el!);
    }
    setup();
    mobile.addEventListener("change", setup);
    return () => {
      mobile.removeEventListener("change", setup);
      io?.disconnect();
    };
  }, []);
  return { ref, active };
}

// `glass` sets the card on the shop's frosted surface (the same glass as the shop toolbar); elsewhere it sits on paper.
export function ProductCard({ item, priority = false, glass: frosted = false }: { item: ShopItem; priority?: boolean; glass?: boolean }) {
  const { product: p, auction } = item;
  const { money } = useStore();
  const tilt = useTilt();
  const { ref: focusRef, active } = useInFocus();
  const sold = p.status === "sold" || p.status === "reserved";

  return (
    // The frame lives on the wrapper so the heart (a sibling of the link, not inside it) sits within it.
    <div
      ref={focusRef}
      data-active={active || undefined}
      className={`group relative ${frosted ? glass : ""} outline outline-transparent outline-offset-0 transition-[outline-offset,outline-color] duration-1000 ease-calm hover:outline-offset-2 hover:outline-ember has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ember data-[active]:outline-offset-2 data-[active]:outline-ember`}
    >
      <Link href={`/shop/${p.slug}`} className="block [perspective:1000px] focus-visible:outline-none">
        <div
          {...tilt}
          className={`relative aspect-[4/5] overflow-hidden ${frosted ? "bg-white/30" : "bg-paper outline outline-line"} transition-transform duration-500 ease-calm [transform:rotateX(var(--rx,0))_rotateY(var(--ry,0))]`}
        >
          {/* At rest the photo sits 2rem in from the top and sides (flush at the bottom).
              When the card is framed (hover, keyboard focus, or in focus on phones) it grows to fill the box. */}
          <div className="absolute inset-x-8 bottom-0 top-8 overflow-hidden transition-[inset] duration-1000 ease-calm motion-reduce:transition-none group-hover:inset-0 group-has-[a:focus-visible]:inset-0 group-data-[active]:inset-0">
            <ProductImage
              src={p.images[0]?.src}
              alt={p.images[0]?.alt ?? `${p.brand} ${p.model}`}
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
              priority={priority}
              className="transition-transform duration-1200 ease-calm group-hover:scale-[1.03]"
            />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-1000 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle at var(--sx,50%) var(--sy,50%), rgb(255 255 255 / 0.45), transparent 45%)" }}
          />
          <div className="absolute left-3 top-3 flex gap-2">
            {auction ? <PhaseBadge auction={auction} /> : null}
            {sold ? <span className="bg-ink px-2 py-1 text-[0.625rem] font-medium uppercase tracking-[0.18em] text-cream">Sold</span> : null}
          </div>
        </div>
        <div className="flex flex-col gap-1 px-2 pb-3 pt-4">
          <p className="label">{p.brand}</p>
          <p className="text-xl leading-tight">{p.model}</p>
          <p className="truncate text-sm text-ink-soft">{p.colorway}</p>
          <div className="mt-2 flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <span className="text-ink-soft">
              EU {p.sizeEu} · {CONDITIONS[p.condition].label}
            </span>
            {auction ? (
              <span className="sm:text-right">
                <span className="block">{money(auction.currentPrice ?? auction.startPrice)}</span>
                <Countdown auction={auction} className="block text-xs text-ink-soft" />
              </span>
            ) : (
              <span>{p.price !== null ? money(p.price) : null}</span>
            )}
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3 z-10">
        <WatchHeart productId={p.id} label={`${p.brand} ${p.model}`} />
      </div>
    </div>
  );
}

function PhaseBadge({ auction }: { auction: NonNullable<ShopItem["auction"]> }) {
  const phase = usePhase(auction);
  if (phase === "live") {
    return (
      <span className="flex items-center gap-1.5 bg-cream/90 px-2 py-1 text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ember">
        <span className="live-dot" /> Live
      </span>
    );
  }
  if (phase === "upcoming") {
    return <span className="bg-cream/90 px-2 py-1 text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ink-soft">Upcoming</span>;
  }
  return null;
}
