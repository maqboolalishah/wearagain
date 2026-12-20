import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description: pages.shippingReturns.intro,
  alternates: { canonical: "/shipping-returns" },
};

export default function Page() {
  return <ContentPage copy={pages.shippingReturns} />;
}
