import { HomeHero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { OurStory } from "@/components/home/our-story";
import { AuctionCard } from "@/components/auction/auction-card";
import { Reveal } from "@/components/reveal";
import { EmptyState } from "@/components/store/empty-state";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { ProductCard } from "@/components/store/product-card";
import { SectionHeading } from "@/components/store/section-heading";
import { auctionPhase } from "@/lib/auction";
import { config } from "@/lib/config";
import { data } from "@/lib/data";

export default async function HomePage() {
  const [auctions, products, settings, viewer] = await Promise.all([
    data.listAuctions(),
    data.listProducts({ type: "buy_now" }),
    data.getSettings(),
    data.getViewer(),
  ]);
  const vault = auctions
    .filter((a) => ["live", "upcoming"].includes(auctionPhase(a)))
    .sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt))
    .slice(0, 4);
  const arrivals = products.slice(0, 8);

  return (
    <>
      <HomeHero signedIn={Boolean(viewer)} isAdmin={viewer?.role === "admin"} whatsapp={settings.whatsapp} belowBar={Boolean(settings.announcement)} />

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

      <HowItWorks />

      <OurStory />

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
