import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, ChevronDown, ChevronLeft, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuctionState } from "@/app/actions/auction";
import { BidPanel } from "@/components/auction/bid-panel";
import { BuyBox } from "@/components/store/buy-box";
import { ProductCard } from "@/components/store/product-card";
import { ProductHero } from "@/components/store/product-hero";
import { TrustRow } from "@/components/store/trust-row";
import { WatchButton } from "@/components/store/watch-button";
import { glassPanel, glassSoft } from "@/components/ui/glass";
import { GlassBackdrop } from "@/components/ui/glass-backdrop";
import { isCloudinaryId } from "@/components/product-image";
import { config } from "@/lib/config";
import { data } from "@/lib/data";
import { productTitle } from "@/lib/format";
import { CONDITIONS, type ConditionGrade, type Product } from "@/lib/types";

function imageUrl(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (!isCloudinaryId(src)) return src.startsWith("/") ? `${config.siteUrl}${src}` : src;
  return `https://res.cloudinary.com/${config.cloudinary.cloudName}/image/upload/f_jpg,q_auto,w_1200/${src}`;
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const item = await data.getProductBySlug((await params).slug);
  if (!item) return { title: "Not found" };
  const p = item.product;
  const title = `${productTitle(p)} ${p.colorway}`;
  const image = imageUrl(p.images[0]?.src);
  return {
    title,
    description: `${p.description} EU ${p.sizeEu}. Condition: ${CONDITIONS[p.condition].label}. Authenticated by wearagain.`,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title, images: image && !image.endsWith(".svg") ? [image] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const item = await data.getProductBySlug(slug);
  if (!item) notFound();
  const { product: p, auction } = item;
  const [viewer, related, settings, auctionState] = await Promise.all([
    data.getViewer(),
    data.listRelated(p, 4),
    data.getSettings(),
    auction ? getAuctionState(auction.id) : null,
  ]);
  const title = productTitle(p);

  const grade = GRADES.indexOf(p.condition) + 1; // 1 (good) to 5 (deadstock)
  const verified = p.authenticity === "verified";

  return (
    <>
      <GlassBackdrop />
      <ProductJsonLd product={p} price={auction ? (auction.currentPrice ?? auction.startPrice) : (p.price ?? 0)} currency={settings.currency} />
      {/* The header: its own section above the photo. Breadcrumb, then the name with brand and authentication beside it. */}
      <header className="container-wide pb-6 pt-6 md:pb-8 md:pt-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
            <li>
              <Link href="/shop" className="inline-flex items-center gap-1 rounded-full py-1 pr-1 transition-colors hover:text-ink">
                <ChevronLeft className="size-3.5" strokeWidth={1.5} aria-hidden /> Shop
              </Link>
            </li>
            <li aria-hidden className="text-mute/60">/</li>
            <li>{p.brand}</li>
            <li aria-hidden className="text-mute/60">/</li>
            <li aria-current="page" className="text-ink">
              {p.model}
            </li>
          </ol>
        </nav>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h1 className="text-4xl leading-[1.05] md:text-5xl xl:text-6xl">{p.model}</h1>
          <div className="flex items-center gap-3 pb-1.5">
            <p className="label text-ember">{p.brand}</p>
            <span className="h-3 w-px bg-ink/15" aria-hidden />
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${verified ? "text-ink" : "text-ink-soft"}`}>
              {verified ? <BadgeCheck className="size-4 text-ember" strokeWidth={1.75} aria-hidden /> : <Clock className="size-4" strokeWidth={1.5} aria-hidden />}
              {verified ? "Authenticated" : "Authentication pending"}
            </span>
          </div>
        </div>
      </header>
      <ProductHero
        images={p.images}
        title={`${title} ${p.colorway}`}
        aside={
          <>
            {/* Size: one pair, so the sizes are facts, not choices. */}
            <section aria-labelledby="size-heading" className={`p-5 ${glassPanel}`}>
              <div className="flex items-center justify-between gap-4">
                <h2 id="size-heading" className="label">
                  Size
                </h2>
                <p className="text-xs text-ink-soft">One pair, this size only</p>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2">
                {(
                  [
                    ["EU", p.sizeEu],
                    ["UK", p.sizeUk],
                    ["US", p.sizeUs],
                  ] as const
                ).map(([k, v], i) => (
                  <div key={k} className={`rounded-xl px-3 py-3 text-center ${i === 0 ? "bg-ink text-cream" : "bg-white/35 text-ink ring-1 ring-white/50 lg:in-data-[tone=dark]:bg-white/10 lg:in-data-[tone=dark]:ring-white/15"}`}>
                    <dt className={`text-[0.625rem] font-medium uppercase tracking-[0.2em] ${i === 0 ? "text-cream/60" : "text-ink-soft"}`}>{k}</dt>
                    <dd className="mt-1 text-2xl font-medium tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {auctionState ? (
              <>
                <BidPanel
                  initial={auctionState}
                  bidder={{
                    signedIn: Boolean(viewer),
                    profileComplete: Boolean(viewer?.fullName && viewer.phone),
                    termsAccepted: Boolean(viewer?.auctionTermsAcceptedAt),
                    blocked: Boolean(viewer?.blocked),
                  }}
                />
                <WatchButton productId={p.id} />
              </>
            ) : (
              <BuyBox productId={p.id} price={p.price ?? 0} available={p.status === "live" && p.saleType === "buy_now"} label={`${title} ${p.colorway}`} />
            )}
          </>
        }
      />

      {/* The details: condition at a glance beside the full story. */}
      <section className="py-16 md:py-24" aria-labelledby="details-heading">
        <div className="container-wide">
          <div className="mb-8 md:mb-10">
            <p className="label text-ember">Know the pair</p>
            <h2 id="details-heading" className="mt-3 text-3xl md:text-4xl">
              The details
            </h2>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Condition at a glance: five steps from Good to Deadstock. */}
            <section aria-labelledby="condition-heading">
              <div className="flex items-baseline justify-between gap-4">
                <h3 id="condition-heading" className="label">
                  Condition
                </h3>
                <p className="text-sm font-medium">
                  {CONDITIONS[p.condition].label} <span className="text-ink-soft tabular-nums">· {grade}/5</span>
                </p>
              </div>
              <div className="mt-4 grid grid-cols-5 gap-1.5" role="img" aria-label={`Condition ${grade} out of 5`}>
                {GRADES.map((g, i) => (
                  <span key={g} className={`h-1.5 rounded-full ${i < grade ? "bg-ember" : "bg-ink/10"}`} />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[0.625rem] uppercase tracking-[0.16em] text-mute">
                <span>Good</span>
                <span>Deadstock</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                {CONDITIONS[p.condition].note} {p.conditionNotes}
              </p>
            </section>

            <div className={`divide-y divide-ink/10 px-5 ${glassSoft}`}>
              {p.story ? <Detail title="Provenance">{p.story}</Detail> : null}
              <Detail title="Authenticity">
                Checked by hand against retail references: stitching, materials, labels, box and construction. If a pair is ever found not to be
                authentic, you receive a full refund.{" "}
                <Link href="/authenticity" className="text-ink underline underline-offset-4 hover:text-ember">
                  How we authenticate
                </Link>
              </Detail>
              <Detail title="Shipping and returns">
                Insured delivery nationwide in three to five working days. Shipping {settings.shippingFee ? `is a flat fee` : "is complimentary"}.
                If the pair is not as described, return it within 3 days of delivery.{" "}
                <Link href="/shipping-returns" className="text-ink underline underline-offset-4 hover:text-ember">
                  Details
                </Link>
              </Detail>
            </div>
          </div>
        </div>
      </section>

      {/* Why buy here. */}
      <section className="pb-16 md:pb-24" aria-label="Why wearagain">
        <div className="container-wide">
          <div className={`p-6 md:p-10 ${glassSoft}`}>
            <TrustRow />
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="border-t border-ink/10 py-16 md:py-24" aria-labelledby="related">
          <div className="container-wide">
            <div className="mb-8 flex items-end justify-between gap-4 md:mb-10">
              <div>
                <p className="label text-ember">More to discover</p>
                <h2 id="related" className="mt-3 text-3xl md:text-4xl">
                  You may also like
                </h2>
              </div>
              <Link href="/shop" className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-ink hover:text-ember">
                View all
                <ArrowRight className="size-4 transition-transform duration-300 ease-calm group-hover:translate-x-1" strokeWidth={1.5} aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 md:grid-cols-4 md:gap-x-6">
              {related.map((r) => (
                <ProductCard key={r.product.id} item={r} glass />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

const GRADES = ["good", "very_good", "excellent", "like_new", "deadstock"] as const satisfies readonly ConditionGrade[];

function Detail({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group py-1" open={open}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/10 text-ink transition-[transform,background-color,color] duration-500 ease-calm group-open:rotate-180 group-open:bg-ink group-open:text-cream" aria-hidden>
          <ChevronDown className="size-4" strokeWidth={1.5} />
        </span>
      </summary>
      <div className="pb-5 pr-10 text-sm leading-relaxed text-ink-soft">{children}</div>
    </details>
  );
}

function ProductJsonLd({ product: p, price, currency }: { product: Product; price: number; currency: string }) {
  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${productTitle(p)} ${p.colorway}`,
    brand: { "@type": "Brand", name: p.brand },
    description: p.description,
    image: p.images.filter((i) => !i.isSpinFrame).map((i) => imageUrl(i.src)),
    sku: p.id,
    itemCondition: p.condition === "deadstock" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url: `${config.siteUrl}/shop/${p.slug}`,
      price,
      priceCurrency: currency,
      availability: p.status === "live" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(json).replace(/</g, "\\u003c"),
      }}
    />
  );
}
