import Link from "next/link";
import { AuctionForm } from "@/components/admin/auction-form";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { Countdown } from "@/components/auction/countdown";
import { Badge } from "@/components/ui/badge";
import { auctionPhase } from "@/lib/auction";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney, productTitle } from "@/lib/format";

export const metadata = { title: "Auctions" };

export default async function AdminAuctions() {
  const [auctions, products, settings] = await Promise.all([data.adminListAuctions(), data.adminListProducts(), data.getSettings()]);
  const money = (n: number) => formatMoney(n, settings.currency);
  const open = new Set(auctions.filter((a) => a.status === "active").map((a) => a.productId));
  const eligible = products
    .filter((p) => !open.has(p.id) && ["draft", "live"].includes(p.status))
    .map((p) => ({ id: p.id, label: `${productTitle(p)} ${p.colorway} · EU ${p.sizeEu}` }));

  return (
    <>
      <PageHeader title="Auctions">Bids in the final {settings.softCloseMinutes} minutes extend the clock. Winners get an order and 48 hours to pay.</PageHeader>
      <Panel title="Start an auction" className="mb-6">
        <div id="new">
          <AuctionForm products={eligible} defaultIncrement={settings.defaultIncrement} />
        </div>
      </Panel>
      <Panel title="All auctions">
        <Table head={["Lot", "Phase", "Price", "Bids", "Reserve", "Ends", ""]} empty={auctions.length ? undefined : "No auctions yet."}>
          {auctions.map((a) => {
            const phase = auctionPhase(a);
            return (
              <tr key={a.id} className="hover:bg-paper">
                <td className="px-5 py-3 font-medium">{productTitle(a.product)}</td>
                <td className="px-5 py-3">
                  <Badge tone={phase === "live" ? "ember" : phase === "cancelled" ? "alert" : "neutral"}>{phase}</Badge>
                </td>
                <td className="px-5 py-3">{money(a.currentPrice ?? a.startPrice)}</td>
                <td className="px-5 py-3">{a.bidCount}</td>
                <td className="px-5 py-3">{a.reservePrice ? `${money(a.reservePrice)} ${a.reserveMet ? "· met" : ""}` : "None"}</td>
                <td className="px-5 py-3">{phase === "live" ? <Countdown auction={a} /> : formatDateTime(a.endsAt)}</td>
                <td className="px-5 py-3 text-right">
                  <Link href={`/admin/auctions/${a.id}`} className="text-xs underline underline-offset-4">
                    Open
                  </Link>
                </td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
