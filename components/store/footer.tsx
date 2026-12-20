import Link from "next/link";
import { config } from "@/lib/config";
import type { Settings } from "@/lib/types";
import { Logo } from "./logo";
import { TrustRow } from "./trust-row";

const vault = config.auctionsEnabled;
const columns: { title: string; links: [href: string, label: string][] }[] = [
  { title: "Shop", links: [["/shop", "All pairs"], ...(vault ? [["/auctions", "The Vault"] as [string, string]] : []), ["/sell", "Sell to wearagain"]] },
  { title: "Care", links: [["/authenticity", "Authenticity"], ["/shipping-returns", "Shipping & returns"], ["/faq", "FAQ"]] },
  { title: "House", links: [["/about", "About"], ["/terms", vault ? "Terms & auction rules" : "Terms"], ["/privacy", "Privacy"]] },
];

export function Footer({ settings }: { settings: Settings }) {
  const whatsapp = settings.whatsapp.replace(/[^0-9]/g, "");
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="container-wide py-10">
        <TrustRow />
      </div>
      <div className="container-wide grid gap-12 border-t border-line py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo className="h-9 md:h-10" />
          <p className="mt-5 text-sm leading-relaxed text-ink-soft">
            A curated house for pre-owned shoes. Every pair sourced, authenticated and described honestly.
          </p>
          <div className="mt-6 flex flex-col gap-1 text-sm">
            {whatsapp ? (
              <a href={`https://wa.me/${whatsapp}`} className="hover:text-ember" rel="noopener">
                WhatsApp {settings.whatsapp}
              </a>
            ) : null}
            {settings.contactEmail ? (
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-ember">
                {settings.contactEmail}
              </a>
            ) : null}
          </div>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="label">{c.title}</p>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-ink-soft transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-wide flex flex-col gap-2 border-t border-line py-6 text-xs text-mute sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
        <p>Brand names belong to their owners. wearagain is an independent reseller.</p>
      </div>
    </footer>
  );
}
