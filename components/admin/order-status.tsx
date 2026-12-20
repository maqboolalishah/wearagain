"use client";

import { useTransition } from "react";
import { updateOrder } from "@/app/actions/admin";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

export function OrderStatusSelect({ id, status }: { id: string; status: OrderStatus }) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      aria-label="Order status"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as OrderStatus;
        if (next === "cancelled" && !window.confirm("Cancel this order? The pairs go back on sale.")) {
          e.target.value = status;
          return;
        }
        startTransition(async () => {
          await updateOrder(id, { status: next });
        });
      }}
      className="h-9 border border-line-strong bg-cream px-2 text-sm disabled:opacity-50"
    >
      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
        <option key={s} value={s}>
          {ORDER_STATUS_LABELS[s]}
        </option>
      ))}
    </select>
  );
}
