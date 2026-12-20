"use client";

import Link from "next/link";
import { Button, buttonClass } from "@/components/ui/button";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-wide flex flex-col items-center py-24 text-center">
      <span className="mb-6 h-px w-12 bg-ember" aria-hidden />
      <h1 className="text-4xl md:text-5xl">Something slipped out of place.</h1>
      <p className="mt-4 max-w-md text-sm text-ink-soft">We couldn&apos;t load this page. Please try again in a moment.</p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className={buttonClass("secondary")}>
          Home
        </Link>
      </div>
    </div>
  );
}
