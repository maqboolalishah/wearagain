import type { Metadata } from "next";
import { BagContents } from "@/components/store/bag-contents";
import { TrustRow } from "@/components/store/trust-row";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function BagPage() {
  return (
    <div className="container-wide grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="mb-8 text-5xl">Your bag</h1>
        <BagContents />
      </div>
      <aside className="border border-line bg-paper p-6 lg:mt-20 lg:self-start">
        <TrustRow compact />
      </aside>
    </div>
  );
}
