import { config } from "@/lib/config";

export const navLinks = [
  { href: "/shop", label: "Shop" },
  ...(config.auctionsEnabled ? [{ href: "/auctions", label: "The Vault" }] : []),
  { href: "/sell", label: "Sell to us" },
  { href: "/authenticity", label: "Authenticity" },
];
