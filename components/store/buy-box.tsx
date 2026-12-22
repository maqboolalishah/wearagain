"use client";

import { useBag } from "@/lib/bag";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { useStore } from "./store-provider";

export function BuyBox({ productId, price, available }: { productId: string; price: number; available: boolean }) {
  const { ids, add } = useBag();
  const { money, setBagOpen } = useStore();
  const inBag = ids.includes(productId);

  return (
    <GlassCard className="-mx-5 p-5">
      <p className="label">Price</p>
      <p className="mt-2 text-5xl leading-none">{money(price)}</p>
      <p className="mt-3 text-sm text-ink-soft">One pair only. Authenticated and ready to ship.</p>
      {available ? (
        <Button
          size="lg"
          className="mt-6 w-full hover:bg-ember!"
          onClick={() => {
            add(productId);
            setBagOpen(true);
          }}
        >
          {inBag ? "In your bag. View bag" : "Add to bag"}
        </Button>
      ) : (
        <Button size="lg" className="mt-6 w-full" disabled>
          Sold
        </Button>
      )}
    </GlassCard>
  );
}
