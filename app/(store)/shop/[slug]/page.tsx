import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuctionState } from "@/app/actions/auction";
import { BidPanel } from "@/components/auction/bid-panel";
import { BuyBox } from "@/components/store/buy-box";
import { Gallery } from "@/components/store/gallery";
import { ProductCard } from "@/components/store/product-card";
import { TrustRow } from "@/components/store/trust-row";
import { WatchButton } from "@/components/store/watch-button";
import { Badge } from "@/components/ui/badge";
import { glassClear } from "@/components/ui/glass";
import { GlassBackdrop } from "@/components/ui/glass-backdrop";
import { GlassCard } from "@/components/ui/glass-card";
import { isCloudinaryId } from "@/components/product-image";
import { config } from "@/lib/config";
import { data } from "@/lib/data";
import { productTitle } from "@/lib/format";
import { CONDITIONS, type Product } from "@/lib/types";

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

  return (
    <>
      <GlassBackdrop />
      <ProductJsonLd product={p} price={auction ? (auction.currentPrice ?? auction.startPrice) : (p.price ?? 0)} currency={settings.currency} />
      <div className="container-wide py-8 md:py-12">
        <nav aria-label="Breadcrumb" className={`mb-8 inline-flex items-center px-4 py-2 text-xs text-ink-soft ${glassClear}`}>
          <Link href="/shop" className="hover:text-ink">
            Shop
          </Link>
          <span className="mx-2 text-mute">/</span>
          <span>{p.brand}</span>
          <span className="mx-2 text-mute">/</span>
          <span className="text-ink">{p.model}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          {/* Desktop: the photos hold still while the details scroll in their own panel beside them. */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <Gallery images={p.images} title={`${title} ${p.colorway}`} />
          </div>
          <div className="flex min-w-0 flex-col gap-8 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:-ml-6 lg:overflow-y-auto lg:overscroll-contain lg:pb-16 lg:pl-6 lg:pr-6 lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-4rem),transparent)] lg:[scrollbar-color:rgb(17_17_17/0.18)_transparent] lg:[scrollbar-width:thin]">
            <div>
              <p className="label text-ember">{p.brand}</p>
              <h1 className="mt-3 text-4xl leading-tight md:text-5xl">{p.model}</h1>
              <p className="mt-2 text-2xl italic text-ink-soft">{p.colorway}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone={p.authenticity === "verified" ? "ember" : "neutral"}>
                  {p.authenticity === "verified" ? "Authenticated" : "Authentication pending"}
                </Badge>
                <Badge>{CONDITIONS[p.condition].label}</Badge>
                {p.releaseYear ? <Badge>{p.releaseYear}</Badge> : null}
              </div>
            </div>

            <div>
              {/* Short burnt-orange dashes sit between the sizes. */}
              <dl className="flex items-center gap-12">
                {[
                  ["EU", p.sizeEu],
                  ["UK", p.sizeUk],
                  ["US", p.sizeUs],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="relative py-4 [&+&]:before:absolute [&+&]:before:-left-[2.125rem] [&+&]:before:top-1/2 [&+&]:before:h-0.5 [&+&]:before:w-5 [&+&]:before:bg-ember"
                  >
                    <dt className="label">{k}</dt>
                    <dd className="mt-1 text-2xl">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {auctionState ? (
              <BidPanel
                initial={auctionState}
                bidder={{
                  signedIn: Boolean(viewer),
                  profileComplete: Boolean(viewer?.fullName && viewer.phone),
                  termsAccepted: Boolean(viewer?.auctionTermsAcceptedAt),
                  blocked: Boolean(viewer?.blocked),
                }}
              />
            ) : (
              <BuyBox productId={p.id} price={p.price ?? 0} available={p.status === "live" && p.saleType === "buy_now"} />
            )}

            <WatchButton productId={p.id} />

            <div className="flex flex-col gap-2">
              <Detail title="Condition report" open>
                <p className="font-medium text-ink">
                  {CONDITIONS[p.condition].label}. <span className="font-normal">{CONDITIONS[p.condition].note}</span>
                </p>
                {p.conditionNotes ? <p className="mt-2">{p.conditionNotes}</p> : null}
              </Detail>
              {p.story ? <Detail title="Provenance">{p.story}</Detail> : null}
              {p.description ? <Detail title="About this pair">{p.description}</Detail> : null}
              <Detail title="Authenticity">
                Checked by hand against retail references: stitching, materials, labels, box and construction. If a pair is ever found not to be
                authentic, you receive a full refund. <Link href="/authenticity" className="underline underline-offset-4">How we authenticate</Link>
              </Detail>
              <Detail title="Shipping and returns">
                Insured delivery nationwide in three to five working days. Shipping {settings.shippingFee ? `is a flat fee` : "is complimentary"}.
                If the pair is not as described, return it within 3 days of delivery.{" "}
                <Link href="/shipping-returns" className="underline underline-offset-4">Details</Link>
              </Detail>
            </div>
            <GlassCard className="-mx-5 p-5">
              <TrustRow compact />
            </GlassCard>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="border-t border-ink/10 py-16 md:py-24" aria-labelledby="related">
          <div className="container-wide">
            <h2 id="related" className="mb-10 text-4xl">
              You may also like
            </h2>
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

function Detail({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <GlassCard className="-mx-5 px-5">
      <details className="group py-5" open={open}>
        <summary className="label flex cursor-pointer list-none items-center justify-between text-ink [&::-webkit-details-marker]:hidden">
          {title}
          <span
            className="grid size-7 place-items-center rounded-full border border-white/50 bg-white/30 text-base leading-none transition-all duration-500 ease-calm group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-cream"
            aria-hidden
          >
            +
          </span>
        </summary>
        <div className="pt-3 text-sm leading-relaxed text-ink-soft">{children}</div>
      </details>
    </GlassCard>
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
