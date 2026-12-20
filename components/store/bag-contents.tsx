"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBagLines, type BagLine } from "@/app/actions/store";
import { ProductImage } from "@/components/product-image";
import { buttonClass } from "@/components/ui/button";
import { useBag } from "@/lib/bag";
import { useStore } from "./store-provider";

export function useBagLines() {
  const { ids } = useBag();
  const [lines, setLines] = useState<BagLine[] | null>(null);
  const key = ids.join(",");
  useEffect(() => {
    let live = true;
    getBagLines(key ? key.split(",") : []).then((l) => live && setLines(l));
    return () => {
      live = false;
    };
  }, [key]);
  return lines;
}

export function BagContents({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const lines = useBagLines();
  const { remove } = useBag();
  const { money } = useStore();

  if (lines === null) {
    return (
      <div className="flex flex-col gap-4 p-6" aria-busy>
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="skeleton size-24" />
            <div className="flex flex-1 flex-col gap-2 py-2">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 py-16 text-center">
        <p className="text-3xl">Your bag is empty</p>
        <p className="max-w-xs text-sm text-ink-soft">Every pair is one of one. When something speaks to you, it is best not to wait.</p>
        <Link href="/shop" onClick={onNavigate} className={buttonClass("secondary")}>
          Explore the shop
        </Link>
      </div>
    );
  }

  const available = lines.filter((l) => l.available);
  const subtotal = available.reduce((sum, l) => sum + l.price, 0);

  return (
    <div className={`flex flex-1 flex-col ${compact ? "min-h-0" : ""}`}>
      <ul className={`flex-1 divide-y divide-line ${compact ? "overflow-y-auto px-6" : ""}`}>
        {lines.map((l) => (
          <li key={l.id} className="flex gap-4 py-5">
            <Link href={`/shop/${l.slug}`} onClick={onNavigate} className="relative size-24 shrink-0 bg-paper">
              <ProductImage src={l.image} alt={l.title} sizes="96px" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <Link href={`/shop/${l.slug}`} onClick={onNavigate} className="text-lg leading-tight">
                {l.title}
              </Link>
              <p className="mt-1 text-sm text-ink-soft">{l.detail}</p>
              {l.available ? null : (
                <p className="mt-2 text-sm text-alert" role="status">
                  Just sold. This pair is no longer available.
                </p>
              )}
              <div className="mt-auto flex items-end justify-between pt-3">
                <button type="button" onClick={() => remove(l.id)} className="text-xs text-ink-soft underline underline-offset-4 hover:text-ink">
                  Remove
                </button>
                <span className={l.available ? "" : "text-mute line-through"}>{money(l.price)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className={`border-t border-line py-6 ${compact ? "px-6" : ""}`}>
        <div className="flex justify-between text-sm">
          <span className="text-ink-soft">Subtotal</span>
          <span>{money(subtotal)}</span>
        </div>
        <p className="mt-1 text-xs text-mute">Shipping calculated at checkout. Every pair authenticated before dispatch.</p>
        <div className="mt-5 flex flex-col gap-3">
          {available.length ? (
            <Link href="/checkout" onClick={onNavigate} className={buttonClass("primary", "lg", "w-full")}>
              Checkout
            </Link>
          ) : null}
          {compact ? (
            <Link href="/bag" onClick={onNavigate} className={buttonClass("secondary", "lg", "w-full")}>
              View bag
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
