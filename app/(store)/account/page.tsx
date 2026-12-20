import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { Countdown } from "@/components/auction/countdown";
import { ProductImage } from "@/components/product-image";
import { EmptyState } from "@/components/store/empty-state";
import { ProductCard } from "@/components/store/product-card";
import { ProfileForm } from "@/components/store/profile-form";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { auctionPhase } from "@/lib/auction";
import { config } from "@/lib/config";
import { data } from "@/lib/data";
import { formatDate, formatDateTime, formatMoney, productTitle } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountPage() {
  const viewer = await data.getViewer();
  if (!viewer) redirect("/login?next=/account");
  const [orders, bids, watchlist, settings] = await Promise.all([data.listMyOrders(), data.listMyBids(), data.listWatchlist(), data.getSettings()]);
  const money = (n: number) => formatMoney(n, settings.currency);
  const awaiting = orders.filter((o) => o.auctionId && o.status === "awaiting_payment");
  const activeBids = bids.filter((b) => auctionPhase(b.auction) !== "ended");

  return (
    <div className="container-wide py-12 md:py-16">
      <header className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label text-ember">Account</p>
          <h1 className="mt-3 text-5xl">{viewer.fullName ? `Welcome, ${viewer.fullName.split(" ")[0]}` : "Your account"}</h1>
          <p className="mt-2 text-sm text-ink-soft">{viewer.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="label border-b border-ink/40 pb-1 text-ink">
            Sign out
          </button>
        </form>
      </header>

      <nav aria-label="Account sections" className="mb-12 flex gap-6 overflow-x-auto border-b border-line pb-4">
        {[
          ["#won", "Won"],
          ...(config.auctionsEnabled ? [["#bids", "My bids"]] : []),
          ["#orders", "Orders"],
          ["#watchlist", "Watchlist"],
          ["#profile", "Profile"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="label shrink-0 text-ink hover:text-ember">
            {label}
          </a>
        ))}
      </nav>

      <div className="flex flex-col gap-20">
        {awaiting.length ? (
          <Section id="won" title="Won, awaiting payment">
            <ul className="flex flex-col gap-4">
              {awaiting.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-4 border border-ember/40 bg-ember-wash p-5">
                  <div>
                    <p className="text-2xl">{o.items[0]?.title}</p>
                    <p className="mt-1 text-sm text-ember">
                      {money(o.total)} due {o.paymentDueAt ? `by ${formatDateTime(o.paymentDueAt)}` : "soon"}
                    </p>
                  </div>
                  <Link href={`/order/${o.id}`} className={buttonClass("primary")}>
                    Pay now
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {config.auctionsEnabled ? (
        <Section id="bids" title="My bids">
          {activeBids.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {activeBids.map(({ auction, myTopBid, winning }) => (
                <li key={auction.id} className="flex items-center gap-4 py-4">
                  <Link href={`/shop/${auction.product.slug}`} className="relative size-20 shrink-0 bg-paper">
                    <ProductImage src={auction.product.images[0]?.src} alt={productTitle(auction.product)} sizes="80px" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/shop/${auction.product.slug}`} className="text-xl">
                      {productTitle(auction.product)}
                    </Link>
                    <p className="mt-1 text-sm text-ink-soft">
                      Your bid {money(myTopBid)} · Current {money(auction.currentPrice ?? auction.startPrice)} · <Countdown auction={auction} />
                    </p>
                  </div>
                  <Badge tone={winning ? "ember" : "alert"}>{winning ? "Winning" : "Outbid"}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">
              No active bids. <Link href="/auctions" className="underline underline-offset-4">Visit the Vault</Link>
            </p>
          )}
        </Section>
        ) : null}

        <Section id="orders" title="Orders">
          {orders.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/order/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-paper">
                    <div>
                      <p className="font-medium">{o.number}</p>
                      <p className="text-sm text-ink-soft">
                        {formatDate(o.createdAt)} · {o.items.length} {o.items.length === 1 ? "pair" : "pairs"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge tone={o.status === "cancelled" ? "alert" : o.status === "awaiting_payment" ? "ember" : "neutral"}>{ORDER_STATUS_LABELS[o.status]}</Badge>
                      <span>{money(o.total)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">No orders yet.</p>
          )}
        </Section>

        <Section id="watchlist" title="Watchlist">
          {watchlist.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {watchlist.map((item) => (
                <ProductCard key={item.product.id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState title="Nothing saved yet.">Tap “Add to watchlist” on any pair and we&apos;ll remind you before its auction ends.</EmptyState>
          )}
        </Section>

        <Section id="profile" title="Profile and address">
          <div className="max-w-2xl">
            <ProfileForm viewer={viewer} />
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mb-6 text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}
