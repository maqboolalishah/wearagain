"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import type { Viewer } from "@/lib/types";
import { AddressFields } from "./address-fields";

export function ProfileForm({ viewer }: { viewer: Viewer }) {
  const [state, action, pending] = useActionState(updateProfile, null);
  return (
    <form action={action} className="flex flex-col gap-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="fullName">
          <Input id="fullName" name="fullName" autoComplete="name" required defaultValue={viewer.fullName} />
        </Field>
        <Field label="Phone" htmlFor="phone" hint="Needed for delivery.">
          <Input id="phone" name="phone" type="tel" autoComplete="tel" required defaultValue={viewer.phone} />
        </Field>
      </div>
      <div>
        <p className="label mb-5">Delivery address</p>
        <AddressFields prefix="address." defaults={viewer.address} withContact={false} />
      </div>
      <div className="flex items-center gap-4">
        <Button type="submit" pending={pending}>
          Save profile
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
