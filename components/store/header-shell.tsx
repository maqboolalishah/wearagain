"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

// On the home page the hero carries its own navigation, so the header waits off-screen
// and slides in once the hero has been scrolled past. Everywhere else it is a plain sticky header.
function subscribe(onChange: () => void) {
  addEventListener("scroll", onChange, { passive: true });
  addEventListener("resize", onChange);
  return () => {
    removeEventListener("scroll", onChange);
    removeEventListener("resize", onChange);
  };
}
const pastHero = () => scrollY > innerHeight * 0.8;

export function HeaderShell({ className, children }: { className: string; children: ReactNode }) {
  const home = usePathname() === "/";
  const scrolled = useSyncExternalStore(subscribe, pastHero, () => false);

  if (!home) return <header className={`sticky top-0 ${className}`}>{children}</header>;
  return (
    <header
      inert={!scrolled}
      className={`fixed inset-x-0 top-0 transition-transform duration-700 ease-calm motion-reduce:transition-none ${scrolled ? "translate-y-0" : "-translate-y-full"} ${className}`}
    >
      {children}
    </header>
  );
}
