import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "Privacy",
  description: pages.privacy.intro,
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <ContentPage copy={pages.privacy} />;
}
