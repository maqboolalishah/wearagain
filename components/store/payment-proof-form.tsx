"use client";

import { useActionState } from "react";
import { uploadPaymentProof } from "@/app/actions/account";
import { Button } from "@/components/ui/button";

export function PaymentProofForm({ orderId, hasProof }: { orderId: string; hasProof: boolean }) {
  const [state, action, pending] = useActionState(uploadPaymentProof, null);
  if (state?.ok || hasProof) {
    return (
      <p className="text-sm text-ink-soft" role="status">
        {state?.message ?? "Payment screenshot received. We'll confirm it shortly."}
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="proof" className="label">
        Upload payment screenshot
      </label>
      <input id="proof" name="proof" type="file" accept="image/*,application/pdf" required className="text-sm file:mr-4 file:border file:border-ink file:bg-cream file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-[0.16em]" />
      <Button type="submit" pending={pending} className="self-start">
        Send screenshot
      </Button>
      {state && !state.ok ? (
        <p className="text-sm text-alert" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
