import type { Metadata } from "next";
import Link from "next/link";
import { SellForm } from "@/components/store/sell-form";
import { buttonClass } from "@/components/ui/button";
import { data } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sell to wearagain",
  description: "Have a pair worth passing on? Send us photos and details. We reply within two working days.",
  alternates: { canonical: "/sell" },
};

const steps = [
  ["Send details", "Photos, size, condition and your asking price."],
  ["We review", "A real person replies within two working days with an offer or a consignment option."],
  ["Get paid", "We collect, authenticate and pay you by bank transfer."],
];

export default async function SellPage() {
  const viewer = await data.getViewer();
  return (
    <div className="container-wide grid gap-14 py-12 md:py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
      <div>
        <p className="label text-ember">Sell to us</p>
        <h1 className="mt-3 text-5xl leading-tight md:text-6xl">Have a pair worth passing on?</h1>
        <p className="mt-5 max-w-md leading-relaxed text-ink-soft">
          We buy shoes in good condition, and we are always looking for grails, limited releases and vintage pairs.
        </p>
        <ol className="mt-10 flex flex-col gap-6">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-5 border-t border-line pt-5">
              <span className="text-xl italic text-ember">{["I", "II", "III"][i]}</span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="mt-1 text-sm text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div>
        {viewer ? (
          <SellForm viewer={viewer} />
        ) : (
          <div className="border border-line bg-paper p-8">
            <p className="text-3xl">Sign in to submit a pair.</p>
            <p className="mt-3 text-sm text-ink-soft">It takes a moment, and lets us reply to you and keep your photos private.</p>
            <Link href="/login?next=/sell" className={buttonClass("primary", "lg", "mt-6")}>
              Sign in
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
