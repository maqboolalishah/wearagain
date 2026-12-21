"use client";

import { ShoppingBag } from "lucide-react";
import { useBag } from "@/lib/bag";
import { Drawer } from "@/components/ui/drawer";
import { BagContents } from "./bag-contents";
import { useStore } from "./store-provider";

// The button can appear more than once (header and home hero); the drawer is rendered once, by BagDrawer.
export function BagButton({ className = "relative -mr-2 p-2 text-ink hover:text-ember" }: { className?: string }) {
  const { ids } = useBag();
  const { setBagOpen } = useStore();
  return (
    <button type="button" onClick={() => setBagOpen(true)} className={className} aria-label={`Bag, ${ids.length} items`}>
      <ShoppingBag className="size-5" strokeWidth={1.25} />
      {ids.length ? (
        <span className="absolute right-0 top-0.5 grid size-4 place-items-center rounded-full bg-ink text-[0.625rem] text-cream">{ids.length}</span>
      ) : null}
    </button>
  );
}

export function BagDrawer() {
  const { bagOpen, setBagOpen } = useStore();
  return (
    <Drawer open={bagOpen} onClose={() => setBagOpen(false)} title="Your bag">
      {bagOpen ? <BagContents compact onNavigate={() => setBagOpen(false)} /> : null}
    </Drawer>
  );
}
