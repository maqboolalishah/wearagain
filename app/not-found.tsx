import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <p className="label text-ember">404</p>
      <h1 className="mt-4 text-5xl">This pair has walked on.</h1>
      <p className="mt-4 max-w-md text-sm text-ink-soft">The page you were looking for has sold, moved or never existed.</p>
      <Link href="/shop" className={buttonClass("primary", "lg", "mt-8")}>
        Explore the shop
      </Link>
    </main>
  );
}
