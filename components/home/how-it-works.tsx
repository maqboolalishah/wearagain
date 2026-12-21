import { HandHeart, PackageCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/reveal";

// "How it works", in the hero's language: on the page's own cream ground,
// wide uppercase type, and three photo cards. Swipeable on phones, a row of three on wider screens.

const steps = [
  {
    icon: HandHeart,
    title: "Sourced",
    text: "We buy from collectors and careful owners, one pair at a time. Never in bulk, never blind.",
    tags: ["Collectors", "Careful owners", "One at a time"],
    image: "/home/step-sourced.jpg",
    alt: "A pair of chestnut leather loafers on navy cloth",
  },
  {
    icon: ShieldCheck,
    title: "Authenticated",
    text: "Checked by hand, then cleaned and photographed before it is ever listed.",
    tags: ["Stitching", "Materials", "Labels", "Box", "Smell"],
    image: "/home/step-authenticated.jpg",
    alt: "Close-up of the brogue stitching on a cognac wingtip",
  },
  {
    icon: PackageCheck,
    title: "Delivered",
    text: "Packed in our box with its condition report, insured, and brought to your door.",
    tags: ["Condition report", "Insured", "3–5 days"],
    image: "/home/step-delivered.jpg",
    alt: "Walking out in a pair of brown leather shoes",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how">
      <div className="relative isolate text-ink [--pad:1.25rem] sm:[--pad:2rem] lg:[--pad:2.75rem]">


        <div className="mx-auto max-w-[1440px] px-[var(--pad)] py-16 md:py-24">
          <Reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="flex items-center gap-2.5 text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-ember">
                <span className="inline-block size-1.5 rounded-full bg-ember" aria-hidden /> How it works
              </p>
              <h2 id="how" className="display-wide mt-4 max-w-[13em] text-[1.65rem] font-medium leading-[1.04] tracking-[-0.01em] min-[375px]:text-[1.85rem] sm:text-[2.4rem] md:text-5xl lg:text-[3.25rem]">
                Three pairs of hands before <span className="text-ember">yours</span>
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft lg:mb-1 lg:text-right">
              Nothing is listed until it has been found, checked and cleaned by people who care about shoes.
            </p>
          </Reveal>

          <ol
            aria-label="Steps"
            className="-mx-[var(--pad)] mt-10 flex snap-x snap-mandatory scroll-px-[var(--pad)] gap-3 overflow-x-auto px-[var(--pad)] pb-1 [scrollbar-width:none] md:mx-0 md:mt-14 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
          >
            {steps.map((s, i) => (
              <li key={s.title} className="w-[84%] shrink-0 snap-start sm:w-[60%] md:w-auto">
                <Reveal delay={i * 0.12} className="h-full">
                  <article className="group relative isolate flex aspect-[4/5] h-full flex-col justify-between overflow-hidden p-5 text-white outline outline-1 -outline-offset-1 outline-transparent transition-[outline-color] duration-700 ease-calm hover:outline-ember sm:p-6 md:aspect-[3/4] lg:p-7">
                    <Image
                      src={s.image}
                      alt={s.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 84vw"
                      className="-z-20 object-cover saturate-[0.85] transition-transform duration-[1600ms] ease-calm group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.45)_0%,rgb(0_0_0/0.1)_30%,rgb(0_0_0/0.55)_58%,rgb(0_0_0/0.9)_100%)]"
                    />

                    <div className="flex items-start justify-between">
                      <span
                        aria-hidden
                        className="display-wide text-[3.25rem] font-semibold leading-none text-transparent [-webkit-text-stroke:1.25px_rgb(255_255_255/0.85)] md:text-[3.75rem]"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors duration-700 ease-calm group-hover:border-ember group-hover:bg-ember md:size-12">
                        <s.icon className="size-5" strokeWidth={1.25} />
                      </span>
                    </div>

                    <div>
                      <span aria-hidden className="block h-0.5 w-8 rounded-full bg-ember transition-[width] duration-700 ease-calm group-hover:w-14" />
                      <h3 className="display-wide mt-4 text-xl font-medium tracking-[0.01em] md:text-[1.375rem]">
                        <span className="sr-only">Step {i + 1}: </span>
                        {s.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/75">{s.text}</p>
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${s.title}: what it covers`}>
                        {s.tags.map((t) => (
                          <li key={t} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[0.6875rem] text-white/85 backdrop-blur-md">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
          <p aria-hidden className="mt-4 flex items-center gap-3 text-[0.6875rem] uppercase tracking-[0.22em] text-ink-soft md:hidden">
            Swipe <span className="h-px w-10 bg-line-strong" /> 01 – 03
          </p>
        </div>
      </div>
    </section>
  );
}
