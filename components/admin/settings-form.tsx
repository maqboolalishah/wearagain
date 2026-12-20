"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/input";
import type { Settings } from "@/lib/types";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border border-line bg-cream p-6">
      <legend className="label bg-cream px-2 text-ink">{title}</legend>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function SettingsForm({ settings: s }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const input = (name: string, label: string, value: string | number, hint?: string, type = "text") => (
    <Field label={label} htmlFor={name} hint={hint}>
      <Input id={name} name={name} type={type} defaultValue={value} inputMode={typeof value === "number" ? "numeric" : undefined} />
    </Field>
  );
  return (
    <form action={action} className="flex max-w-3xl flex-col gap-6">
      <Group title="Store">
        {input("storeName", "Store name", s.storeName)}
        {input("currency", "Currency", s.currency, "Three-letter code, e.g. PKR, USD, AED.")}
        {input("whatsapp", "WhatsApp number", s.whatsapp, "Shown in the footer and on orders.")}
        {input("contactEmail", "Contact email", s.contactEmail, undefined, "email")}
        <div className="sm:col-span-2">{input("announcement", "Announcement bar", s.announcement, "Leave empty to hide the bar.")}</div>
      </Group>
      <Group title="Delivery and payment">
        {input("shippingFee", "Shipping fee", s.shippingFee, "0 shows as complimentary.")}
        {input("codMax", "Cash on Delivery limit", s.codMax, "Orders above this total must pay by bank transfer.")}
        <div className="sm:col-span-2">
          <Checkbox name="codEnabled" defaultChecked={s.codEnabled} label="Offer Cash on Delivery" />
        </div>
      </Group>
      <Group title="Bank transfer details">
        {input("bankName", "Bank", s.bank.bankName)}
        {input("accountTitle", "Account title", s.bank.accountTitle)}
        {input("accountNumber", "Account number", s.bank.accountNumber)}
        {input("iban", "IBAN", s.bank.iban)}
      </Group>
      <Group title="Auction defaults">
        {input("defaultIncrement", "Default minimum increment", s.defaultIncrement)}
        {input("softCloseMinutes", "Soft close (minutes)", s.softCloseMinutes, "A bid in this final window extends the end by the same amount.")}
        {input("paymentWindowHours", "Payment window (hours)", s.paymentWindowHours, "Time winners have to pay.")}
      </Group>
      <div className="flex items-center gap-4">
        <Button type="submit" pending={pending}>
          Save settings
        </Button>
        {state ? (
          <p className={`text-sm ${state.ok ? "text-ink-soft" : "text-alert"}`} role="status">
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
