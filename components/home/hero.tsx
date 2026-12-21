import { ArrowUpRight, MessageCircle, User } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BagButton } from "@/components/store/bag-button";
import { Logo } from "@/components/store/logo";
import { MobileMenu } from "@/components/store/mobile-menu";
import { navLinks } from "@/components/store/nav-links";
import { FilmBackdrop, FilmIndicator, FilmProvider, FilmToggle } from "./hero-film";

/*
  The home hero: a rounded film frame with two cream "notches" cut into it, one top right
  (account, bag, Shop now) and one bottom left (the numbers), each joined to the frame by a
  smooth diagonal shoulder and an inverted corner, so the frame reads as one cut-out shape.

  Sizes shared by the pieces live in CSS variables on the frame:
    --r     frame corner radius          --sh     shoulder width
    --tab   top notch height             --tab2   bottom notch height
    --pad   inner padding for content laid over the film
*/

const cream = "var(--color-cream)";
// An S-curve from the frame edge into the notch; the cream side is filled.
const shoulderTop = "M0 0C50 0 50 100 100 100L100 0Z"; // sits left of the top notch
const shoulderBottom = "M0 0C50 0 50 100 100 100L0 100Z"; // sits right of the bottom notch

function Shoulder({ path, className }: { path: string; className: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className={`absolute h-full w-[var(--sh)] ${className}`}>
      <path d={path} fill={cream} />
    </svg>
  );
}

// Cream square with a quarter circle cut out of it: rounds the film where it meets a notch.
function InvertedCorner({ at, className }: { at: string; className: string }) {
  const style: CSSProperties = { background: `radial-gradient(circle at ${at}, transparent calc(var(--r) - 0.5px), ${cream} var(--r))` };
  return <span aria-hidden className={`absolute h-[calc(var(--r)+1px)] w-[var(--r)] ${className}`} style={style} />;
}

const circle =
  "relative size-11 place-items-center rounded-full border border-ink/15 text-ink transition-colors duration-500 ease-calm hover:border-ink hover:bg-ink hover:text-cream md:size-14";

const stats = [
  { value: "Rs 4,000", label: "Starting price" },
  { value: "100%", label: "Checked by hand" },
  { value: "3–5 days", label: "Delivery" },
];

export function HomeHero({
  signedIn,
  isAdmin,
  whatsapp,
  belowBar = false,
}: {
  signedIn: boolean;
  isAdmin: boolean;
  whatsapp: string;
  /** True when the announcement bar sits above the hero, so the frame still fits the first screen. */
  belowBar?: boolean;
}) {
  const wa = whatsapp.replace(/[^0-9]/g, "");
  return (
    <section aria-label="Welcome" className="bg-cream p-2.5 sm:p-4">
      <FilmProvider>
        <div
          data-film
          className={`${belowBar ? "[--bar:3.4rem] sm:[--bar:2.3rem]" : "[--bar:0rem]"} relative isolate h-[calc(100svh-1.25rem-var(--bar))] max-h-[60rem] min-h-[38rem] [--pad:1.25rem] [--r:1.5rem] [--sh:2.75rem] [--tab2:5rem] [--tab:3.5rem] sm:h-[calc(100svh-2rem-var(--bar))] sm:[--pad:2rem] md:[--r:2rem] md:[--sh:4.5rem] md:[--tab2:6.25rem] md:[--tab:4.25rem] lg:[--pad:2.75rem]`}
        >
          {/* The film, graded darker and warmer so white type holds on any frame. */}
          <div className="absolute inset-0 overflow-hidden rounded-[var(--r)] bg-ink">
            <FilmBackdrop />
            <div aria-hidden className="absolute inset-0 bg-black/25" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.62)_0%,rgb(0_0_0/0.28)_45%,rgb(0_0_0/0)_75%)]" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.45)_0%,rgb(0_0_0/0)_22%,rgb(0_0_0/0)_60%,rgb(0_0_0/0.5)_100%)]" />
          </div>

          {/* Navigation over the film. The cream header takes over once the hero is scrolled past. */}
          <nav aria-label="Main" className="absolute left-[var(--pad)] top-0 z-10 flex h-[var(--tab)] items-center gap-3 text-white md:gap-4 xl:h-[calc(var(--tab)+1rem)] xl:gap-12">
            <MobileMenu isAdmin={isAdmin} buttonClassName="-ml-2 p-2 xl:hidden" />
            <Link href="/" aria-current="page" aria-label="wearagain home" className="shrink-0">
              <Logo className="h-4 brightness-0 invert sm:h-5 md:h-6" />
            </Link>
            <ul className="hidden items-center gap-8 xl:flex">
              <li>
                <Link href="/" aria-current="page" className="relative block py-2 text-[0.8125rem] tracking-[0.02em] text-white">
                  Home
                  <span aria-hidden className="absolute -inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-white" />
                </Link>
              </li>
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block py-2 text-[0.8125rem] tracking-[0.02em] text-white/75 transition-colors duration-300 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Top-right notch */}
          <div className="absolute right-0 top-0 z-10 flex h-[var(--tab)] items-start gap-2 bg-cream pl-2 md:gap-3 md:pl-3">
            <Shoulder path={shoulderTop} className="right-[calc(100%-1px)] top-0" />
            {wa ? (
              <a href={`https://wa.me/${wa}`} rel="noopener" target="_blank" aria-label="Message us on WhatsApp" className={`${circle} hidden lg:grid`}>
                <MessageCircle className="size-5" strokeWidth={1.25} />
              </a>
            ) : null}
            <Link href={signedIn ? "/account" : "/login"} aria-label={signedIn ? "Your account" : "Sign in"} className={`${circle} hidden min-[400px]:grid`}>
              <User className="size-5" strokeWidth={1.25} />
            </Link>
            <BagButton className={`${circle} grid`} />
            <Link
              href="/shop"
              className="group/cta hidden h-14 items-center gap-6 rounded-full border border-ink/15 pl-7 pr-1.5 text-sm font-medium text-ink transition-colors duration-500 ease-calm hover:border-ink md:flex"
            >
              Shop now
              <span className="grid size-11 place-items-center rounded-full bg-ink text-cream transition-colors duration-500 ease-calm group-hover/cta:bg-ember">
                <ArrowUpRight className="size-4 transition-transform duration-500 ease-calm group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" strokeWidth={1.5} />
              </span>
            </Link>
          </div>
          <InvertedCorner at="0 100%" className="right-0 top-[calc(var(--tab)-1px)] z-10" />

          {/* Headline and film control */}
          <div className="absolute inset-x-[var(--pad)] bottom-[calc(var(--tab2)+2.25rem)] z-10 text-white md:bottom-[calc(var(--tab2)+3rem)] lg:bottom-[calc(var(--tab2)+4.5rem)] lg:right-auto">
            <h1 className="display-wide max-w-[11.5em] text-[1.7rem] font-medium leading-[1.02] tracking-[-0.01em] text-balance min-[375px]:text-[1.95rem] sm:text-[2.6rem] md:text-5xl lg:text-[3.5rem] xl:text-[4.25rem]">
              Shoes with a past, pairs with a future
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75 md:mt-6 md:text-[0.9375rem]">
              Pre-owned pairs from Rs 4,000, each one checked by hand, cleaned and described honestly.
            </p>
            <FilmToggle className="mt-7 md:mt-9" />
          </div>

          <FilmIndicator className="absolute right-[calc(var(--pad)-0.25rem)] top-[calc(var(--tab)+18%)] z-10 hidden h-[30%] sm:flex" />

          {/* Glass card, bottom right */}
          <aside className="absolute bottom-4 right-4 z-10 hidden w-[19.5rem] rounded-[1.5rem] border border-white/10 bg-black/30 p-6 text-white backdrop-blur-xl lg:block">
            <h2 className="display-wide text-base font-medium tracking-[0.01em]">Checked by hand</h2>
            <p className="mt-3 text-[0.8125rem] leading-relaxed text-white/70">
              Every pair is authenticated, cleaned and photographed before it is listed, and arrives with an honest condition report.
            </p>
            <Link
              href="/authenticity"
              className="mt-6 flex h-11 items-center justify-center rounded-full border border-white/40 text-sm transition-colors duration-500 ease-calm hover:border-white hover:bg-white hover:text-ink"
            >
              How we check
            </Link>
          </aside>

          {/* Bottom-left notch: the numbers on wider screens, the main call to action on phones */}
          <div className="absolute bottom-0 left-0 z-10 flex h-[var(--tab2)] items-end bg-cream pr-2 md:pr-3">
            <Shoulder path={shoulderBottom} className="bottom-0 left-[calc(100%-1px)]" />
            <dl className="hidden h-[5.5rem] items-center gap-10 rounded-full border border-ink/15 px-10 md:flex lg:gap-12 lg:px-12">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse gap-1.5">
                  <dt className="text-xs text-ink-soft">{s.label}</dt>
                  <dd className="text-[1.375rem] font-medium leading-none tracking-[-0.01em] [font-family:var(--font-display)] [font-stretch:112%]">{s.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href="/shop"
              className="group/cta flex h-[4.25rem] items-center gap-5 rounded-full border border-ink/15 pl-6 pr-2 text-sm font-medium text-ink md:hidden"
            >
              Shop the collection
              <span className="grid size-[3.25rem] place-items-center rounded-full bg-ink text-cream transition-colors group-active/cta:bg-ember">
                <ArrowUpRight className="size-4" strokeWidth={1.5} />
              </span>
            </Link>
          </div>
          <InvertedCorner at="100% 0" className="bottom-[calc(var(--tab2)-1px)] left-0 z-10" />
        </div>
      </FilmProvider>
    </section>
  );
}
