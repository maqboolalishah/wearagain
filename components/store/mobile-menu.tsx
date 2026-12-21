"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Drawer } from "@/components/ui/drawer";
import { navLinks } from "./nav-links";

const more = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/account", label: "Account" },
];

export function MobileMenu({ isAdmin, buttonClassName = "-ml-2 p-2 md:hidden" }: { isAdmin: boolean; buttonClassName?: string }) {
  const [open, setOpen] = useState(false);
  const links = isAdmin ? [...more, { href: "/admin", label: "Admin" }] : more;
  return (
    <>
      <button type="button" className={buttonClassName} aria-label="Open menu" onClick={() => setOpen(true)}>
        <Menu className="size-5" strokeWidth={1.25} />
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Menu">
        <nav aria-label="Mobile" className="flex flex-col px-6 py-6" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="border-b border-line py-4 text-3xl">
              {l.label}
            </Link>
          ))}
          <div className="mt-8 flex flex-col gap-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="label text-ink">
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      </Drawer>
    </>
  );
}
