"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { checkoutOptions, placeOrder } from "@/app/actions/account";
import { ProductImage } from "@/components/product-image";
import { Button, buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useBag } from "@/lib/bag";
import type { Address, PaymentMethod } from "@/lib/types";
import { AddressFields } from "./address-fields";
import { useBagLines } from "./bag-contents";
import { useStore } from "./store-provider";
import { TrustRow } from "./trust-row";

type Options = Awaited<ReturnType<typeof checkoutOptions>>;
const steps = ["Details", "Payment", "Review"] as const;

export function CheckoutForm({ email, address }: { email: string; address: Address | null }) {
  const lines = useBagLines();
  const { clear, remove } = useBag();
  const { money } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [options, setOptions] = useState<Options | null>(null);
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [state, action, pending] = useActionState(placeOrder, null);

  const available = lines?.filter((l) => l.available) ?? [];
  const ids = available.map((l) => l.id).join(",");
  const subtotal = available.reduce((s, l) => s + l.price, 0);
  const total = subtotal + (options?.shippingFee ?? 0);
  const chosen = options?.methods.find((m) => m.id === method) ?? null;

  useEffect(() => {
    checkoutOptions(ids ? ids.split(",") : []).then(setOptions);
  }, [ids]);

  useEffect(() => {
    if (state?.ok && state.redirectTo) {
      clear();
      router.push(state.redirectTo);
    }
  }, [state, clear, router]);

  if (lines === null) return <div className="skeleton h-96" aria-busy />;

  if (!available.length && !state?.ok) {
    return (
      <div className="flex flex-col items-start gap-6">
        <p className="text-3xl">There is nothing to check out.</p>
        {lines.length ? <p className="text-sm text-alert">The pairs in your bag have just sold.</p> : null}
        <Link href="/shop" className={buttonClass("secondary")}>
          Back to the shop
        </Link>
      </div>
    );
  }

  function next(e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form;
    if (step === 0 && form && !form.reportValidity()) return;
    setStep(step + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <form action={action} className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16" noValidate={step > 0}>
      <input type="hidden" name="productIds" value={ids} />
      <div>
        <ol className="mb-10 flex gap-6 text-sm" aria-label="Checkout steps">
          {steps.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className={`label ${i === step ? "text-ink" : i < step ? "text-ember" : "text-mute"}`}>
              <span className="mr-2 text-base normal-case italic">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <fieldset className={step === 0 ? "flex flex-col gap-8" : "hidden"}>
          <legend className="sr-only">Contact and delivery</legend>
          <Field label="Email" htmlFor="email" hint="For your receipt and delivery updates.">
            <Input id="email" name="email" type="email" required autoComplete="email" defaultValue={email} />
          </Field>
          <AddressFields defaults={address} />
          <Button size="lg" className="self-start" onClick={next}>
            Continue to payment
          </Button>
        </fieldset>

        <fieldset className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
          <legend className="sr-only">Payment method</legend>
          {options?.methods.length ? (
            options.methods.map((m) => (
              <label key={m.id} className={`flex cursor-pointer gap-4 border p-5 transition-colors ${method === m.id ? "border-ink" : "border-line hover:border-line-strong"}`}>
                <input type="radio" name="paymentMethod" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-1 size-4 accent-ink" />
                <span>
                  <span className="block font-medium">{m.label}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{m.description}</span>
                </span>
              </label>
            ))
          ) : (
            <p className="text-sm text-ink-soft">Payment options are loading…</p>
          )}
          <div className="mt-4 flex gap-3">
            <Button size="lg" disabled={!method} onClick={next}>
              Review order
            </Button>
            <Button variant="ghost" onClick={() => setStep(0)}>
              Back
            </Button>
          </div>
        </fieldset>

        <div className={step === 2 ? "flex flex-col gap-6" : "hidden"}>
          <p className="text-sm leading-relaxed text-ink-soft">
            Paying by <strong className="font-medium text-ink">{chosen?.label}</strong>.{" "}
            {method === "bank_transfer"
              ? "After placing the order you'll see our bank details and can upload your payment screenshot."
              : "Please keep the exact amount ready for the courier."}
          </p>
          <p className="text-xs text-mute">
            By placing this order you agree to our <Link href="/terms" className="underline underline-offset-4">terms of sale</Link>.
          </p>
          {state && !state.ok ? (
            <div className="border-l-2 border-alert px-4 py-3 text-sm text-alert" role="alert">
              {state.message}
              {state.message.startsWith("Just sold") ? (
                <button type="button" className="ml-2 underline underline-offset-4" onClick={() => lines.filter((l) => !l.available).forEach((l) => remove(l.id))}>
                  Update bag
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="flex gap-3">
            <Button type="submit" size="lg" pending={pending}>
              Place order · {money(total)}
            </Button>
            <Button variant="ghost" onClick={() => setStep(1)}>
              Back
            </Button>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-6 border border-line bg-paper p-6 lg:self-start">
        <p className="label">Order summary</p>
        <ul className="flex flex-col gap-4">
          {lines.map((l) => (
            <li key={l.id} className="flex gap-3">
              <div className="relative size-16 shrink-0 border border-line bg-cream">
                <ProductImage src={l.image} alt={l.title} sizes="64px" />
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="text-base leading-tight">{l.title}</p>
                <p className="text-ink-soft">{l.detail}</p>
                {l.available ? null : <p className="text-alert">Just sold</p>}
              </div>
              <span className={`text-sm ${l.available ? "" : "text-mute line-through"}`}>{money(l.price)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Insured shipping</dt>
            <dd>{options ? (options.shippingFee ? money(options.shippingFee) : "Complimentary") : "…"}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base">
            <dt>Total</dt>
            <dd className="text-2xl">{money(total)}</dd>
          </div>
        </dl>
        <TrustRow compact />
      </aside>
    </form>
  );
}
