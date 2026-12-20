"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { toggleWatch } from "@/app/actions/store";
import { formatMoney } from "@/lib/format";

interface StoreContextValue {
  currency: string;
  signedIn: boolean;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  money: (amount: number) => string;
  // Watchlist, shared by every heart on the page so they always agree.
  isWatched: (productId: string) => boolean;
  toggleWatched: (productId: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  currency,
  signedIn,
  watchIds,
  children,
}: {
  currency: string;
  signedIn: boolean;
  watchIds: string[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [bagOpen, setBagOpen] = useState(false);
  const [watched, setWatched] = useState(() => new Set(watchIds));
  const money = (amount: number) => formatMoney(amount, currency);

  const flip = (id: string) =>
    setWatched((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  function toggleWatched(productId: string) {
    if (!signedIn) return router.push("/login");
    flip(productId); // optimistic; undone if the server refuses
    toggleWatch(productId).then((result) => {
      if ("error" in result) flip(productId);
    });
  }

  return (
    <StoreContext
      value={{ currency, signedIn, bagOpen, setBagOpen, money, isWatched: (id) => watched.has(id), toggleWatched }}
    >
      {children}
    </StoreContext>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
