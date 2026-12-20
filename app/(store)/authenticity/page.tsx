import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "Authenticity",
  description: pages.authenticity.intro,
  alternates: { canonical: "/authenticity" },
};

export default function Page() {
  return <ContentPage copy={pages.authenticity} />;
}
