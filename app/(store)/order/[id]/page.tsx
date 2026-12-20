import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductImage } from "@/components/product-image";
import { PaymentProofForm } from "@/components/store/payment-proof-form";
import { Badge } from "@/components/ui/badge";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/types";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  if (!(await data.getViewer())) redirect(`/login?next=/order/${id}`);
  const [order, settings] = await Promise.all([data.getOrder(id), data.getSettings()]);
  if (!order) notFound();
  const money = (n: number) => formatMoney(n, settings.currency);
  const needsTransfer = order.paymentMethod === "bank_transfer" && order.status === "awaiting_payment";

  return (
    <div className="container-wide max-w-4xl py-12 md:py-20">
      <p className="label text-ember">Order {order.number}</p>
      <h1 className="mt-3 text-5xl leading-tight">{order.auctionId ? "Congratulations. The pair is yours." : "Thank you. Your order is confirmed."}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
        <Badge tone={order.status === "awaiting_payment" ? "ember" : "neutral"}>{ORDER_STATUS_LABELS[order.status]}</Badge>
        <span>Placed {formatDateTime(order.createdAt)}</span>
      </div>

      {needsTransfer ? (
        <section className="mt-10 border border-ember/40 bg-ember-wash p-6 md:p-8">
          <h2 className="text-3xl">Complete your bank transfer</h2>
          <p className="mt-2 text-sm text-ember">
            Transfer {money(order.total)}
            {order.paymentDueAt ? ` by ${formatDateTime(order.paymentDueAt)}` : ""}, using {order.number} as the reference.
          </p>
          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Bank", settings.bank.bankName],
              ["Account title", settings.bank.accountTitle],
              ["Account number", settings.bank.accountNumber],
              ["IBAN", settings.bank.iban],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="label">{k}</dt>
                  <dd className="mt-1 select-all font-mono text-[0.9375rem]">{v}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-8 border-t border-ember/30 pt-6">
            <PaymentProofForm orderId={order.id} hasProof={Boolean(order.paymentProof)} />
          </div>
        </section>
      ) : order.paymentMethod === "cod" && order.status === "awaiting_payment" ? (
        <p className="mt-8 text-sm text-ink-soft">Cash on Delivery: please have {money(order.total)} ready for the courier. We&apos;ll message you with tracking.</p>
      ) : null}

      <section className="mt-12 grid gap-10 md:grid-cols-[1fr_280px]">
        <div>
          <h2 className="label mb-4">Items</h2>
          <ul className="divide-y divide-line border-y border-line">
            {order.items.map((it) => (
              <li key={it.productId} className="flex items-center gap-4 py-4">
                <div className="relative size-20 shrink-0 bg-paper">
                  <ProductImage src={it.image} alt={it.title} sizes="80px" />
                </div>
                <div className="flex-1">
                  <p className="text-xl leading-tight">{it.title}</p>
                  <p className="text-sm text-ink-soft">{it.size}</p>
                </div>
                <span>{money(it.price)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd>{money(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Shipping</dt>
              <dd>{order.shippingFee ? money(order.shippingFee) : "Complimentary"}</dd>
            </div>
            <div className="flex justify-between pt-2 text-base">
              <dt>Total</dt>
              <dd className="text-2xl">{money(order.total)}</dd>
            </div>
          </dl>
        </div>
        <div className="text-sm">
          <h2 className="label mb-4">Delivering to</h2>
          <address className="not-italic leading-relaxed text-ink-soft">
            {order.address.fullName}
            <br />
            {order.address.line1}
            {order.address.line2 ? (
              <>
                <br />
                {order.address.line2}
              </>
            ) : null}
            <br />
            {[order.address.city, order.address.province, order.address.postalCode].filter(Boolean).join(", ")}
            <br />
            {order.address.phone}
          </address>
          {!order.address.line1 ? (
            <p className="mt-3 text-ink-soft">
              Add your delivery address in your <Link href="/account#profile" className="underline underline-offset-4">profile</Link>, or reply on WhatsApp.
            </p>
          ) : null}
        </div>
      </section>
      <p className="mt-12 text-sm text-ink-soft">
        Questions? <Link href="/faq" className="underline underline-offset-4">Read the FAQ</Link>
        {settings.whatsapp ? ` or message us on WhatsApp at ${settings.whatsapp}.` : "."}
      </p>
    </div>
  );
}
