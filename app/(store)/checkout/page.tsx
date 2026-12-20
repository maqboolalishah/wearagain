import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/store/checkout-form";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const viewer = await data.getViewer();
  if (!viewer) redirect("/login?next=/checkout");
  return (
    <div className="container-wide py-12 md:py-16">
      <h1 className="mb-10 text-5xl">Checkout</h1>
      <CheckoutForm email={viewer.email} address={viewer.address ?? { fullName: viewer.fullName, phone: viewer.phone, line1: "", line2: "", city: "", province: "", postalCode: "" }} />
    </div>
  );
}
