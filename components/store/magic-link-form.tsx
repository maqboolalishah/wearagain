"use client";

import { useActionState } from "react";
import { sendMagicLink } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

export function MagicLinkForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(sendMagicLink, null);
  if (state?.ok) {
    return (
      <div className="border border-line bg-paper p-6" role="status">
        <p className="text-2xl">Check your inbox</p>
        <p className="mt-2 text-sm text-ink-soft">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" htmlFor="email" error={state && !state.ok ? state.message : undefined}>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </Field>
      <Button type="submit" size="lg" pending={pending}>
        Email me a sign-in link
      </Button>
    </form>
  );
}
