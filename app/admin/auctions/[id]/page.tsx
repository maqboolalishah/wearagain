import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelAuction } from "@/app/actions/admin";
import { ActionButton } from "@/components/admin/action-button";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { Countdown } from "@/components/auction/countdown";
import { auctionPhase } from "@/lib/auction";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney, productTitle } from "@/lib/format";

export const metadata = { title: "Auction" };

export default async function AdminAuction({ params }: PageProps<"/admin/auctions/[id]">) {
  const { id } = await params;
  const [result, settings] = await Promise.all([data.adminGetAuction(id), data.getSettings()]);
  if (!result) notFound();
  const { auction: a, bids } = result;
  const money = (n: number) => formatMoney(n, settings.currency);
  const phase = auctionPhase(a);

  return (
    <>
      {phase === "live" ? <AutoRefresh /> : null}
      <PageHeader
        title={productTitle(a.product)}
        action={
          <div className="flex items-center gap-4">
            <Link href={`/shop/${a.product.slug}`} className="text-xs underline underline-offset-4">
              View lot
            </Link>
            {a.status === "active" ? (
              <ActionButton action={cancelAuction.bind(null, a.id)} confirm="Cancel this auction? Bidders will no longer see it.">
                Cancel auction
              </ActionButton>
            ) : null}
          </div>
        }
      >
        {a.product.colorway} · {phase}
      </PageHeader>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Current", money(a.currentPrice ?? a.startPrice)],
          ["Bids", String(a.bidCount)],
          ["Reserve", a.reservePrice ? `${money(a.reservePrice)}${a.reserveMet ? " (met)" : ""}` : "None"],
          ["Buy now", a.buyNowPrice ? money(a.buyNowPrice) : "None"],
        ].map(([k, v]) => (
          <div key={k} className="border border-line bg-cream p-5">
            <p className="label">{k}</p>
            <p className="mt-2 text-2xl">{v}</p>
          </div>
        ))}
        <div className="border border-line bg-cream p-5">
          <p className="label">{phase === "upcoming" ? "Opens" : "Ends"}</p>
          <p className="mt-2 text-2xl">
            <Countdown auction={a} />
          </p>
          <p className="mt-1 text-xs text-ink-soft">{formatDateTime(a.endsAt)}</p>
        </div>
      </div>
      <Panel title="Bid history">
        <Table head={["Bidder", "Public alias", "Amount", "Time"]} empty={bids.length ? undefined : "No bids yet."}>
          {bids.map((b) => (
            <tr key={b.id}>
              <td className="px-5 py-3">{b.bidderEmail}</td>
              <td className="px-5 py-3 font-mono text-xs">{b.alias}</td>
              <td className="px-5 py-3">{money(b.amount)}</td>
              <td className="px-5 py-3 text-ink-soft">{formatDateTime(b.createdAt)}</td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
