import { updateOrder } from "@/app/actions/admin";
import { ActionButton } from "@/components/admin/action-button";
import { OrderStatusSelect } from "@/components/admin/order-status";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/format";

export const metadata = { title: "Orders" };

export default async function AdminOrders() {
  const [orders, settings] = await Promise.all([data.adminListOrders(), data.getSettings()]);
  const money = (n: number) => formatMoney(n, settings.currency);
  return (
    <>
      <PageHeader title="Orders">Pending payment → Paid → Shipped → Delivered. Marking payment received sets the order to Paid.</PageHeader>
      <Panel>
        <Table head={["Order", "Customer", "Items", "Total", "Payment", "Status"]} empty={orders.length ? undefined : "No orders yet."}>
          {orders.map((o) => (
            <tr key={o.id} className="align-top">
              <td className="px-5 py-4">
                <p className="font-medium">{o.number}</p>
                <p className="text-xs text-ink-soft">{formatDateTime(o.createdAt)}</p>
                {o.auctionId ? <p className="mt-1 text-xs text-ember">Auction win</p> : null}
              </td>
              <td className="px-5 py-4">
                <p>{o.address.fullName || o.email}</p>
                <p className="text-xs text-ink-soft">{o.address.phone}</p>
                <p className="text-xs text-ink-soft">{[o.address.line1, o.address.city].filter(Boolean).join(", ")}</p>
              </td>
              <td className="px-5 py-4 text-xs">
                {o.items.map((i) => (
                  <p key={i.productId}>{i.title}</p>
                ))}
              </td>
              <td className="px-5 py-4">{money(o.total)}</td>
              <td className="px-5 py-4">
                <p>{o.paymentMethod === "cod" ? "Cash on Delivery" : "Bank transfer"}</p>
                {o.paymentProof ? (
                  o.paymentProof.startsWith("http") ? (
                    <a href={o.paymentProof} target="_blank" rel="noopener" className="text-xs underline underline-offset-4">
                      View screenshot
                    </a>
                  ) : (
                    <p className="text-xs text-ink-soft">Screenshot: {o.paymentProof}</p>
                  )
                ) : null}
                {o.paymentDueAt && !o.paymentReceivedAt ? <p className="text-xs text-ink-soft">Due {formatDateTime(o.paymentDueAt)}</p> : null}
                <div className="mt-2">
                  {o.paymentReceivedAt ? (
                    <p className="text-xs text-ember">Received {formatDateTime(o.paymentReceivedAt)}</p>
                  ) : (
                    <ActionButton action={updateOrder.bind(null, o.id, { paymentReceived: true })}>Mark paid</ActionButton>
                  )}
                </div>
              </td>
              <td className="px-5 py-4">
                <OrderStatusSelect id={o.id} status={o.status} />
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
