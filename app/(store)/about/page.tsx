import type { Metadata } from "next";
import { ContentPage } from "@/components/store/content-page";
import { pages } from "@/content/pages";

export const metadata: Metadata = {
  title: "About",
  description: pages.about.intro,
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <ContentPage copy={pages.about} />;
}
