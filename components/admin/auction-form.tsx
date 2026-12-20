"use client";

import { useActionState, useState } from "react";
import { createAuction } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";

// datetime-local inputs are in the admin's own timezone; we send exact ISO times.
function localInput(date: Date) {
  const d = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
}

export function AuctionForm({ products, defaultIncrement }: { products: { id: string; label: string }[]; defaultIncrement: number }) {
  const [state, action, pending] = useActionState(createAuction, null);
  const [startsAt, setStartsAt] = useState(() => localInput(new Date(Date.now() + 5 * 60_000)));
  const [endsAt, setEndsAt] = useState(() => localInput(new Date(Date.now() + 3 * 86_400_000)));

  if (!products.length) {
    return <p className="px-5 py-6 text-sm text-ink-soft">Add a product first. Any pair without an open auction can be put up for auction here.</p>;
  }

  return (
    <form action={action} className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
      <div className="sm:col-span-2 lg:col-span-3">
        <Field label="Product" htmlFor="productId">
          <Select id="productId" name="productId" required>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Start price" htmlFor="startPrice">
        <Input id="startPrice" name="startPrice" inputMode="numeric" required />
      </Field>
      <Field label="Minimum increment" htmlFor="minIncrement">
        <Input id="minIncrement" name="minIncrement" inputMode="numeric" required defaultValue={defaultIncrement} />
      </Field>
      <Field label="Reserve (hidden, optional)" htmlFor="reservePrice" hint="Bidders only see whether it has been met.">
        <Input id="reservePrice" name="reservePrice" inputMode="numeric" />
      </Field>
      <Field label="Buy-now price (optional)" htmlFor="buyNowPrice" hint="Disappears once bidding passes it.">
        <Input id="buyNowPrice" name="buyNowPrice" inputMode="numeric" />
      </Field>
      <Field label="Starts" htmlFor="startsLocal">
        <Input id="startsLocal" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
      </Field>
      <Field label="Ends" htmlFor="endsLocal">
        <Input id="endsLocal" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} required />
      </Field>
      <input type="hidden" name="startsAt" value={startsAt ? new Date(startsAt).toISOString() : ""} />
      <input type="hidden" name="endsAt" value={endsAt ? new Date(endsAt).toISOString() : ""} />
      <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-3">
        <Button type="submit" pending={pending}>
          Create auction
        </Button>
        {state && !state.ok ? (
          <p className="text-sm text-alert" role="alert">
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
