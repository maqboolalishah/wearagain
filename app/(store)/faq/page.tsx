import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "FAQ",
  description: pages.faq.intro,
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return <ContentPage copy={pages.faq} />;
}
