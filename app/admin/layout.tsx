import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/store/logo";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/admin";
import { isDemo } from "@/lib/config";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | wearagain admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const viewer = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:flex-row">
      <aside className="border-b border-line bg-cream lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-6 lg:py-7">
          <Link href="/admin" className="flex items-baseline gap-2">
            <Logo className="h-6 !text-2xl" />
            <span className="label text-ember">Admin</span>
          </Link>
          <Link href="/" className="label text-ink lg:mt-3 lg:block">
            View store
          </Link>
        </div>
        <AdminNav />
        <div className="hidden px-6 py-6 text-xs text-mute lg:absolute lg:bottom-0 lg:block">
          {viewer.email}
          {isDemo ? <p className="mt-1 text-ember">Demo mode: changes reset on restart</p> : null}
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
