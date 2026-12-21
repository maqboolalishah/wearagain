import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/store/empty-state";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters, SortSelect } from "@/components/store/shop-filters";
import { data } from "@/lib/data";
import { parseShopParams } from "@/lib/shop-params";

export const metadata: Metadata = {
  title: "Shop",
  description: "Checked, cleaned thrift sneakers and shoes, one of each, from Rs 4,000.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const filters = parseShopParams(await searchParams);
  const [all, items] = await Promise.all([data.listProducts(), data.listProducts(filters)]);
  const brands = [...new Set(all.map((i) => i.product.brand))].sort();
  const sizes = [...new Set(all.map((i) => i.product.sizeEu))].sort((a, b) => Number(a) - Number(b));

  return (
    <div className="container-wide py-12 md:py-16">
      <header className="mb-10 md:mb-14">
        <p className="label text-ember">The collection</p>
        <h1 className="mt-3 text-5xl md:text-6xl">Shop</h1>
        <p className="mt-3 max-w-lg text-sm text-ink-soft">
          Thrift pairs from Rs 4,000. Every pair is one of one: checked, cleaned and described down to the last crease.
        </p>
      </header>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
        <Suspense>
          <ShopFilters brands={brands} sizes={sizes} count={items.length} />
        </Suspense>
        <section aria-label="Products">
          <div className="mb-6 hidden items-center justify-between border-b border-line pb-4 lg:flex">
            <p className="text-sm text-ink-soft" aria-live="polite">
              {items.length} {items.length === 1 ? "pair" : "pairs"}
            </p>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
          {items.length ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 md:grid-cols-3 md:gap-x-6">
              {items.map((item, i) => (
                <ProductCard key={item.product.id} item={item} priority={i < 4} />
              ))}
            </div>
          ) : all.length ? (
            <EmptyState title="Nothing matches those filters yet.">
              New pairs arrive every week. Try widening your search, or clear the filters to see everything.
            </EmptyState>
          ) : (
            <EmptyState title="The shelves are being restocked." action={<NewsletterForm />}>
              Join the list to hear first when new pairs land.
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
