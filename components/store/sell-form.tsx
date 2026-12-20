"use client";

import { useActionState } from "react";
import { submitToSell } from "@/app/actions/store";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { CONDITIONS, type ConditionGrade, type Viewer } from "@/lib/types";

export function SellForm({ viewer }: { viewer: Viewer }) {
  const [state, action, pending] = useActionState(submitToSell, null);
  if (state?.ok) {
    return (
      <div className="border border-line bg-paper p-8" role="status">
        <p className="text-3xl">Received with thanks.</p>
        <p className="mt-3 text-sm text-ink-soft">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Brand" htmlFor="brand">
          <Input id="brand" name="brand" required placeholder="e.g. Nike" />
        </Field>
        <Field label="Model and colourway" htmlFor="model">
          <Input id="model" name="model" required placeholder="e.g. Dunk Low Panda" />
        </Field>
        <Field label="Size" htmlFor="size">
          <Input id="size" name="size" required placeholder="e.g. UK 8 / EU 42.5" />
        </Field>
        <Field label="Condition" htmlFor="condition">
          <Select id="condition" name="condition" defaultValue="excellent">
            {(Object.keys(CONDITIONS) as ConditionGrade[]).map((c) => (
              <option key={c} value={c}>
                {CONDITIONS[c].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Asking price" htmlFor="askingPrice">
          <Input id="askingPrice" name="askingPrice" inputMode="numeric" required pattern="[0-9]*" />
        </Field>
        <Field label="Photos" htmlFor="photos" hint="Up to 8 photos: both sides, soles, labels and box.">
          <input id="photos" name="photos" type="file" multiple accept="image/*" className="pt-3 text-sm file:mr-3 file:border file:border-ink file:bg-cream file:px-3 file:py-1.5 file:text-xs file:uppercase file:tracking-[0.16em]" />
        </Field>
      </div>
      <Field label="Anything we should know?" htmlFor="notes">
        <Textarea id="notes" name="notes" placeholder="Where you bought them, how often worn, box and extras." />
      </Field>
      <div className="grid gap-5 border-t border-line pt-6 sm:grid-cols-3">
        <Field label="Your name" htmlFor="name">
          <Input id="name" name="name" required defaultValue={viewer.fullName} />
        </Field>
        <Field label="Email" htmlFor="sell-email">
          <Input id="sell-email" name="email" type="email" required defaultValue={viewer.email} />
        </Field>
        <Field label="Phone" htmlFor="sell-phone">
          <Input id="sell-phone" name="phone" type="tel" required defaultValue={viewer.phone} />
        </Field>
      </div>
      {state && !state.ok ? (
        <p className="text-sm text-alert" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" pending={pending} className="self-start">
        Submit for review
      </Button>
    </form>
  );
}
