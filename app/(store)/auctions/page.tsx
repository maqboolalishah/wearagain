import type { Metadata } from "next";
import Link from "next/link";
import { AuctionCard } from "@/components/auction/auction-card";
import { EmptyState } from "@/components/store/empty-state";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { redirect } from "next/navigation";
import { auctionPhase } from "@/lib/auction";
import { config } from "@/lib/config";
import { data } from "@/lib/data";
import type { AuctionPhase } from "@/lib/types";

export const metadata: Metadata = {
  title: "The Vault: live auctions",
  description: "Rare and limited pairs, authenticated and sold by auction. Bid live, with soft close and a transparent bid history.",
  alternates: { canonical: "/auctions" },
};

const tabs: { key: AuctionPhase; label: string }[] = [
  { key: "live", label: "Live" },
  { key: "upcoming", label: "Upcoming" },
  { key: "ended", label: "Ended" },
];

const empty: Record<string, { title: string; text: string }> = {
  live: { title: "The Vault is being restocked.", text: "Join the list to hear first when the next lots open." },
  upcoming: { title: "No lots are scheduled yet.", text: "New lots are announced to the list a few days before they open." },
  ended: { title: "No closed lots yet.", text: "Results of past auctions will appear here." },
};

export default async function AuctionsPage({ searchParams }: PageProps<"/auctions">) {
  if (!config.auctionsEnabled) redirect("/shop");
  const tabParam = (await searchParams).tab;
  const tab = tabs.find((t) => t.key === tabParam)?.key ?? "live";
  const auctions = await data.listAuctions();
  const counts = Object.fromEntries(tabs.map((t) => [t.key, auctions.filter((a) => auctionPhase(a) === t.key).length]));
  const list = auctions
    .filter((a) => auctionPhase(a) === tab)
    .sort((a, b) => (tab === "ended" ? Date.parse(b.endsAt) - Date.parse(a.endsAt) : Date.parse(a.endsAt) - Date.parse(b.endsAt)));

  return (
    <div className="container-wide py-12 md:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="label text-ember">Auctions</p>
        <h1 className="mt-3 text-5xl md:text-6xl">The Vault</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          Our rarest pairs are sold by auction. Bids are binding, a bid in the final two minutes extends the clock, and reserves are kept
          private. <Link href="/terms#auctions" className="underline underline-offset-4">Auction terms</Link>
        </p>
      </header>
      <nav aria-label="Auction status" className="mb-10 flex gap-8 border-b border-line">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.key === "live" ? "/auctions" : `/auctions?tab=${t.key}`}
            aria-current={t.key === tab ? "page" : undefined}
            className={`label -mb-px border-b pb-4 transition-colors ${t.key === tab ? "border-ink text-ink" : "border-transparent hover:text-ink"}`}
          >
            {t.label} <span className="text-mute">({counts[t.key]})</span>
          </Link>
        ))}
      </nav>
      <h2 className="sr-only">{tabs.find((t) => t.key === tab)?.label} lots</h2>
      {list.length ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {list.map((a, i) => (
            <AuctionCard key={a.id} auction={a} lot={i + 1} />
          ))}
        </div>
      ) : (
        <EmptyState title={empty[tab].title} action={tab === "ended" ? undefined : <NewsletterForm />}>
          {empty[tab].text}
        </EmptyState>
      )}
    </div>
  );
}
