import type { Metadata, Viewport } from "next";
import { Archivo, Cormorant_Garamond, Inter } from "next/font/google";
import { StoreProvider } from "@/components/store/store-provider";
import { brand } from "@/lib/brand";
import { config } from "@/lib/config";
import { data } from "@/lib/data";
import "./globals.css";

// Inter is the theme font for everything: headings, body, prices and labels.
const sans = Inter({ variable: "--font-inter", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
// A classic serif kept for a few accent lines only (font-classic), e.g. "Pairs with a future." on the home page.
// A wide display face for the home hero headline, matching the geometric, extended lettering of the logo.
const display = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const classic = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500"], style: ["italic"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "wearagain | Thrift pre-owned shoes from Rs 4,000", template: "%s | wearagain" },
  description:
    "Checked, cleaned pre-owned shoes at thrift prices, starting from Rs 4,000. One of each, described honestly, delivered nationwide.",
  icons: { icon: brand.icon },
  openGraph: { siteName: "wearagain", type: "website", locale: "en_PK" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f3eee3" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [settings, viewer, watchIds] = await Promise.all([data.getSettings(), data.getViewer(), data.watchlistIds()]);
  return (
    <html lang="en" className={`${sans.variable} ${classic.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <StoreProvider currency={settings.currency} signedIn={Boolean(viewer)} watchIds={watchIds}>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
