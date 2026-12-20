import Link from "next/link";
import { Countdown } from "@/components/auction/countdown";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { auctionPhase } from "@/lib/auction";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney, productTitle } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/types";

export default async function AdminDashboard() {
  const [stats, auctions, orders, submissions, settings] = await Promise.all([
    data.adminStats(),
    data.adminListAuctions(),
    data.adminListOrders(),
    data.adminListSubmissions(),
    data.getSettings(),
  ]);
  const money = (n: number) => formatMoney(n, settings.currency);
  const live = auctions.filter((a) => auctionPhase(a) === "live");
  const cards = [
    ["Revenue, 30 days", money(stats.revenue30d)],
    ["Awaiting payment", stats.ordersAwaitingPayment],
    ["Ready to ship", stats.ordersToShip],
    ["Live auctions", stats.liveAuctions],
    ["New submissions", stats.pendingSubmissions],
  ] as const;

  return (
    <>
      <PageHeader
        title="Dashboard"
        action={
          <div className="flex gap-2">
            <Link href="/admin/products/new" className={buttonClass("primary", "sm")}>
              Add product
            </Link>
            <Link href="/admin/auctions#new" className={buttonClass("secondary", "sm")}>
              Start auction
            </Link>
          </div>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-line bg-cream p-5">
            <p className="label">{label}</p>
            <p className="mt-2 text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Live auctions" action={<Link href="/admin/auctions" className="text-xs underline underline-offset-4">All</Link>}>
          {live.length ? (
            <ul className="divide-y divide-line">
              {live.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/auctions/${a.id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-paper">
                    <span>
                      <span className="block font-medium">{productTitle(a.product)}</span>
                      <span className="text-xs text-ink-soft">
                        {a.bidCount} bids · {a.hasReserve ? (a.reserveMet ? "reserve met" : "reserve not met") : "no reserve"}
                      </span>
                    </span>
                    <span className="text-right text-sm">
                      <span className="block">{money(a.currentPrice ?? a.startPrice)}</span>
                      <Countdown auction={a} className="text-xs text-ink-soft" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-sm text-ink-soft">No auctions are live right now.</p>
          )}
        </Panel>
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="text-xs underline underline-offset-4">All</Link>}>
          {orders.length ? (
            <ul className="divide-y divide-line">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 px-5 py-4 text-sm">
                  <span>
                    <span className="block font-medium">{o.number}</span>
                    <span className="text-xs text-ink-soft">{formatDateTime(o.createdAt)}</span>
                  </span>
                  <Badge tone={o.status === "awaiting_payment" ? "ember" : "neutral"}>{ORDER_STATUS_LABELS[o.status]}</Badge>
                  <span>{money(o.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-sm text-ink-soft">No orders yet.</p>
          )}
        </Panel>
        <Panel title="Pending submissions" action={<Link href="/admin/submissions" className="text-xs underline underline-offset-4">All</Link>}>
          {submissions.filter((s) => s.status === "new").length ? (
            <ul className="divide-y divide-line">
              {submissions
                .filter((s) => s.status === "new")
                .slice(0, 5)
                .map((s) => (
                  <li key={s.id} className="flex justify-between gap-4 px-5 py-4 text-sm">
                    <span>
                      {s.brand} {s.model} <span className="text-ink-soft">· {s.size}</span>
                    </span>
                    <span>{money(s.askingPrice)}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-sm text-ink-soft">Nothing waiting for review.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
