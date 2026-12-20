"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

// A button that runs a server action, with an optional confirmation.
export function ActionButton({
  action,
  confirm,
  children,
  variant = "secondary",
}: {
  action: () => Promise<{ error: string } | undefined | void>;
  confirm?: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return (
    <span className="inline-flex items-center gap-3">
      <Button
        size="sm"
        variant={variant}
        pending={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          setError("");
          startTransition(async () => {
            const result = await action();
            if (result && "error" in result) setError(result.error);
          });
        }}
      >
        {children}
      </Button>
      {error ? <span className="text-xs text-alert">{error}</span> : null}
    </span>
  );
}
