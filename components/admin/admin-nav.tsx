"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/products", "Products"],
  ["/admin/auctions", "Auctions"],
  ["/admin/orders", "Orders"],
  ["/admin/submissions", "Submissions"],
  ["/admin/users", "Users"],
  ["/admin/settings", "Settings"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3">
      {links.map(([href, label]) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-[2px] px-3 py-2 text-sm transition-colors ${active ? "bg-ink text-cream" : "text-ink-soft hover:bg-paper hover:text-ink"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
