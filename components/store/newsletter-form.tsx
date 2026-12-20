"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/store";
import { Button } from "@/components/ui/button";

export function NewsletterForm({ cta = "Join the list" }: { cta?: string }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  if (state?.ok) {
    return (
      <p className="text-sm text-ink-soft" role="status">
        {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="Your email"
        className="h-12 flex-1 border-b border-ink/30 bg-transparent px-1 text-[0.9375rem] placeholder:text-mute focus:border-ink focus:outline-none"
      />
      <Button type="submit" pending={pending}>
        {cta}
      </Button>
      {state && !state.ok ? (
        <p className="text-sm text-alert sm:basis-full" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
