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
      <ProductJsonLd product={p} price={auction ? (auction.currentPrice ?? auction.startPrice) : (p.price ?? 0)} currency={settings.currency} />
      <div className="container-wide py-8 md:py-12">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs text-ink-soft">
          <Link href="/shop" className="hover:text-ink">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span>{p.brand}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <Gallery images={p.images} title={`${title} ${p.colorway}`} />
          <div className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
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

            <dl className="grid grid-cols-3 border-y border-line text-center">
              {[
                ["EU", p.sizeEu],
                ["UK", p.sizeUk],
                ["US", p.sizeUs],
              ].map(([k, v]) => (
                <div key={k} className="border-l border-line py-4 first:border-0">
                  <dt className="label">{k}</dt>
                  <dd className="mt-1 text-2xl">{v}</dd>
                </div>
              ))}
            </dl>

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

            <div className="divide-y divide-line border-y border-line">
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
            <TrustRow compact />
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="border-t border-line bg-paper py-16 md:py-24" aria-labelledby="related">
          <div className="container-wide">
            <h2 id="related" className="mb-10 text-4xl">
              You may also like
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
              {related.map((r) => (
                <ProductCard key={r.product.id} item={r} />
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
    <details className="group py-4" open={open}>
      <summary className="label flex cursor-pointer list-none items-center justify-between text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-base transition-transform duration-300 group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="pt-3 text-sm leading-relaxed text-ink-soft">{children}</div>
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
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />;
}
