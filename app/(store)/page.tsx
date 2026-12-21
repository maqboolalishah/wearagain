import Link from "next/link";
import { AuctionCard } from "@/components/auction/auction-card";
import { ProductImage } from "@/components/product-image";
import { Reveal } from "@/components/reveal";
import { EmptyState } from "@/components/store/empty-state";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { Swoosh } from "@/components/store/swoosh";
import { HeroStage } from "@/components/three/hero-stage";
import { buttonClass } from "@/components/ui/button";
import { auctionPhase } from "@/lib/auction";
import { brand } from "@/lib/brand";
import { config } from "@/lib/config";
import { data } from "@/lib/data";

const steps = [
  { n: "I", title: "Sourced", text: "We buy from collectors and careful owners, one pair at a time. Never in bulk, never blind." },
  { n: "II", title: "Authenticated", text: "Every pair is checked by hand: stitching, materials, labels, box and smell. Then cleaned and photographed." },
  { n: "III", title: "Delivered", text: "Packed in our box with its condition report, insured, and delivered to your door in three to five days." },
];

export default async function HomePage() {
  const [auctions, products] = await Promise.all([data.listAuctions(), data.listProducts({ type: "buy_now" })]);
  const vault = auctions
    .filter((a) => ["live", "upcoming"].includes(auctionPhase(a)))
    .sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt))
    .slice(0, 4);
  const arrivals = products.slice(0, 8);
  const storyImage = products.find((i) => i.product.featured)?.product.images[0] ?? arrivals[0]?.product.images[0];

  return (
    <>
      <section className="relative overflow-clip bg-paper md:h-[140vh]">
        <div className="container-wide grid items-center gap-6 pb-14 pt-10 md:sticky md:top-[4.5rem] md:h-[calc(100dvh-4.5rem)] md:grid-cols-[1fr_1.1fr] md:py-0">
          <div className="order-2 md:order-1 md:self-start md:pt-16 lg:pt-20">
            <p className="label text-ember">Thrift · Checked · From Rs 4,000</p>
            <h1 className="mt-5 text-[2.05rem] leading-[1.04] min-[375px]:text-[2.4rem] md:text-5xl lg:text-[4rem]">
              Shoes with a past.
              <br />
              <span className="whitespace-nowrap font-classic text-[1.2em] font-medium italic tracking-normal text-ink-soft">
                Pairs{" "}
                <span className="relative inline-block">
                  with a future
                  <Swoosh className="absolute inset-x-0 -bottom-[0.22em] h-[0.3em]" />
                </span>
                .
              </span>
            </h1>
            <p className="mt-8 max-w-md text-base leading-relaxed text-ink-soft">
              Pre-owned shoes worth wearing again, starting from Rs 4,000. Everyday classics and good runners, each one checked by hand,
              cleaned and described honestly.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              {config.auctionsEnabled ? (
                <Link href="/auctions" className={buttonClass("primary", "lg")}>
                  Enter the Vault
                </Link>
              ) : null}
              <Link href="/shop" className={buttonClass(config.auctionsEnabled ? "secondary" : "primary", "lg")}>
                Shop the collection
              </Link>
            </div>
          </div>
          <div className="order-1 mx-auto w-full max-w-[640px] md:order-2">
            <HeroStage modelUrl={brand.heroModel} logoUrl={brand.logo} />
          </div>
        </div>
      </section>

      {config.auctionsEnabled ? (
      <section className="container-wide py-20 md:py-28" aria-label="The Vault">
        <Reveal>
          <SectionHeading eyebrow="Live auctions" title="The Vault" href="/auctions" linkLabel="All lots" />
        </Reveal>
        {vault.length ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {vault.map((a, i) => (
              <Reveal key={a.id} delay={i * 0.08}>
                <AuctionCard auction={a} lot={i + 1} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState title="The Vault is being restocked." action={<NewsletterForm />}>
            Join the list to hear first when the next rare pairs go under the hammer.
          </EmptyState>
        )}
      </section>
      ) : null}

      <section className="border-t border-line bg-paper py-20 md:py-28">
        <div className="container-wide">
          <Reveal>
            <SectionHeading eyebrow="From Rs 4,000" title="New arrivals" href="/shop" linkLabel="Shop all" />
          </Reveal>
          {arrivals.length ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 md:gap-x-6">
              {arrivals.map((item, i) => (
                <Reveal key={item.product.id} delay={(i % 4) * 0.06}>
                  <ProductCard item={item} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="New pairs are being authenticated." action={<NewsletterForm />}>
              The shelves are quiet for a moment. Join the list and we will write when they land.
            </EmptyState>
          )}
        </div>
      </section>

      <section className="container-wide py-20 md:py-28" aria-labelledby="how">
        <Reveal>
          <p className="label text-ember">How it works</p>
          <h2 id="how" className="mt-3 max-w-2xl text-4xl md:text-5xl">
            Every pair passes through three pairs of hands before yours.
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1} className="md:border-l md:border-line md:px-10 md:first:border-0 md:first:pl-0">
              <span className="text-xl italic text-ember" aria-hidden>
                {s.n}
              </span>
              <h3 className="mt-3 text-3xl">{s.title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="container-wide grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
          <Reveal className="relative aspect-[4/5] overflow-hidden border border-line bg-paper shadow-soft">
            <ProductImage src={storyImage?.src} alt={storyImage?.alt ?? "A pair from the collection"} sizes="(min-width: 768px) 50vw, 100vw" />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="label text-ember">Our story</p>
            <h2 className="mt-3 text-4xl md:text-5xl">Good shoes deserve a second life.</h2>
            <div className="mt-6 flex max-w-lg flex-col gap-4 leading-relaxed text-ink-soft">
              <p>
                wearagain began with a single pair: a grail bought, worn twice, and left in a cupboard. It deserved better. So do the people
                still looking for it.
              </p>
              <p>
                We keep it simple: honest descriptions, clean pairs and fair thrift prices, so good shoes stay on feet instead of in landfill.
              </p>
            </div>
            <Link href="/about" className="label mt-8 inline-block border-b border-ink/40 pb-1 text-ink hover:border-ember hover:text-ember">
              Read our story
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="container-wide py-20 text-center md:py-28">
        <Reveal className="flex flex-col items-center">
          <p className="label text-ember">The list</p>
          <h2 className="mt-3 max-w-xl text-4xl md:text-5xl">First word on every drop.</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
            New drops, quiet restocks and the occasional story. A few letters a month, never more.
          </p>
          <div className="mt-8 flex w-full justify-center">
            <NewsletterForm />
          </div>
        </Reveal>
      </section>
    </>
  );
}
