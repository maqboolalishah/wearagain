import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/store/empty-state";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { ActiveFilters, BrandBar, RefineButton, SortSelect, type FacetCounts } from "@/components/store/shop-filters";
import { glass, glassLg } from "@/components/ui/glass";
import { GlassBackdrop } from "@/components/ui/glass-backdrop";
import { data } from "@/lib/data";
import { displayPrice } from "@/lib/data/filters";
import { parseShopParams } from "@/lib/shop-params";
import type { ConditionGrade } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Checked, cleaned thrift sneakers and shoes, one of each, from Rs 4,000.",
  alternates: { canonical: "/shop" },
};

function tally<T extends string>(values: T[]) {
  const m = new Map<T, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const filters = parseShopParams(await searchParams);
  const [all, items] = await Promise.all([data.listProducts(), data.listProducts(filters)]);

  const prices = all.map(displayPrice).filter((p) => p > 0);
  const lowest = prices.length ? Math.min(...prices) : 4000;
  // How many pairs sit behind each option, counted across the whole catalogue.
  const facets: FacetCounts = {
    price: { floor: Math.floor(lowest / 500) * 500, ceil: Math.ceil((prices.length ? Math.max(...prices) : 10000) / 500) * 500 },
    brands: [...tally(all.map((i) => i.product.brand))].sort(([a], [b]) => a.localeCompare(b, "en", { sensitivity: "base" })),
    sizes: [...tally(all.map((i) => i.product.sizeEu))].sort(([a], [b]) => Number(a) - Number(b)),
    conditions: Object.fromEntries(tally(all.map((i) => i.product.condition as ConditionGrade))),
  };
  const facts = [
    { value: String(all.length), label: all.length === 1 ? "pair in stock" : "pairs in stock" },
    { value: `Rs ${lowest.toLocaleString("en-PK")}`, label: "lowest price" },
    { value: "1 of 1", label: "every pair" },
  ];

  return (
    <>
      <GlassBackdrop />
      <header className="container-wide pb-8 pt-12 md:pb-10 md:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="flex items-center gap-4 text-[0.6875rem] font-medium uppercase tracking-[0.28em] text-ember">
              <span aria-hidden className="h-px w-8 bg-ember" />
              The collection
            </p>
            <h1 className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <span className="display-wide text-[3.75rem] font-medium leading-[0.9] tracking-[-0.02em] sm:text-[5rem] lg:text-[6.5rem]">Shop</span>
              <span className="font-classic text-[2rem] font-medium italic leading-none text-ember sm:text-[2.5rem] lg:text-[3rem]">one of each.</span>
            </h1>
            <p className="mt-6 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">
              Thrift pairs, checked and cleaned by hand and described down to the last crease. When one sells, it is gone.
            </p>
          </div>
          <dl className="grid grid-cols-3 divide-x divide-line border-y border-line py-5 lg:min-w-[27rem]">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col-reverse gap-1.5 px-4 first:pl-0 last:pr-0 lg:px-6">
                <dt className="text-[0.6875rem] text-mute">{f.label}</dt>
                <dd className="text-lg font-medium leading-none tracking-[-0.01em] [font-family:var(--font-display)] [font-stretch:112%] sm:text-xl">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Toolbar. Phones: one glass bar split into Refine | Sort, with brands as quiet tabs beneath.
          lg and up: a single glass bar holding brand chips, Refine and Sort. */}
      <div className="relative z-30">
        <div className="container-wide">
          <div className={`flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4 lg:p-2 ${glassLg}`}>
            <div
              className={`flex items-stretch divide-x divide-ink/10 lg:order-2 lg:items-center lg:gap-2 lg:divide-x-0 ${glass} lg:border-0 lg:bg-transparent lg:shadow-none lg:[backdrop-filter:none]`}
            >
              <Suspense>
                <RefineButton facets={facets} count={items.length} />
                <SortSelect />
              </Suspense>
            </div>
            <div className="min-w-0 flex-1 lg:order-1">
              <Suspense>
                <BrandBar facets={facets} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>

      <div className="container-wide py-10 md:py-12">
        <section aria-label="Products">
          <div className="mb-8 flex flex-col gap-4">
            <p className="text-sm text-ink-soft" aria-live="polite">
              Showing <span className="font-medium text-ink">{items.length}</span> of {all.length} {all.length === 1 ? "pair" : "pairs"}
            </p>
            <Suspense>
              <ActiveFilters />
            </Suspense>
          </div>
          {items.length ? (
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
              {items.map((item, i) => (
                <ProductCard key={item.product.id} item={item} priority={i < 4} glass />
              ))}
            </div>
          ) : all.length ? (
            <EmptyState title="Nothing matches those filters yet.">
              New pairs arrive every week. Try removing a filter above, or clear them all to see everything.
            </EmptyState>
          ) : (
            <EmptyState title="The shelves are being restocked." action={<NewsletterForm />}>
              Join the list to hear first when new pairs land.
            </EmptyState>
          )}
        </section>
      </div>
    </>
  );
}
