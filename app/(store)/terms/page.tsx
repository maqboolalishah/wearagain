import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "Terms of sale",
  description: pages.terms.intro,
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <ContentPage copy={pages.terms} />;
}
