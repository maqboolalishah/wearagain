import { User } from "lucide-react";
import Link from "next/link";
import { BagButton } from "./bag-button";
import { HeaderShell } from "./header-shell";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { navLinks } from "./nav-links";
import { NotificationBell } from "./notification-bell";

export function Header({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
  return (
    <HeaderShell className="z-40 border-b border-line bg-cream/90 backdrop-blur-md">
      <div className="container-wide grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[4.5rem]">
        <nav aria-label="Main" className="flex items-center gap-7">
          <MobileMenu isAdmin={isAdmin} />
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="label hidden text-ink transition-colors hover:text-ember md:inline">
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href="/" aria-label="wearagain home" className="justify-self-center">
          <Logo className="h-[22px] sm:h-7 md:h-8" />
        </Link>
        <div className="flex items-center justify-end gap-1 sm:gap-2">
          {isAdmin ? (
            <Link href="/admin" className="label mr-2 hidden text-ember lg:inline">
              Admin
            </Link>
          ) : null}
          {signedIn ? <NotificationBell /> : null}
          <Link href={signedIn ? "/account" : "/login"} className="p-2 text-ink hover:text-ember" aria-label={signedIn ? "Your account" : "Sign in"}>
            <User className="size-5" strokeWidth={1.25} />
          </Link>
          <BagButton />
        </div>
      </div>
    </HeaderShell>
  );
}
