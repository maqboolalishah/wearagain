import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { storyFilms } from "@/lib/story-films";
import { LoopFilm } from "./story-films";

// "Our story", told quietly: two films (a pair forgotten, then worn again) set like prints on the page,
// beside an editorial column: a heading, the founding story as a pull quote, and the journey in one line.

// One pair's journey, matching the two film captions with the step in between.
const journey = [storyFilms.before.caption, "Checked by hand", storyFilms.after.caption];

export function OurStory() {
  return (
    <section aria-labelledby="story" className="border-y border-line">
      <div className="container-wide grid items-center gap-14 py-20 md:grid-cols-12 md:gap-10 md:py-28 lg:gap-16">
        {/* Two films, offset like prints: the smaller "before" in grey, the larger "after" in full colour. */}
        <Reveal className="md:col-span-6">
          <div className="relative mx-auto aspect-[10/11] w-full max-w-[34rem]">
            <figure className="absolute left-0 top-0 w-[50%]">
              <figcaption className="mb-3 flex items-baseline gap-3 text-[0.6875rem] uppercase tracking-[0.22em] text-mute">
                <span className="text-ink">01</span>
                {storyFilms.before.caption}
              </figcaption>
              <div className="relative aspect-[3/4] overflow-hidden bg-paper">
                <LoopFilm {...storyFilms.before} className="grayscale brightness-[0.85] contrast-[1.05]" />
              </div>
            </figure>

            <figure className="absolute bottom-0 right-0 z-10 w-[60%]">
              <div className="relative aspect-[4/5] overflow-hidden bg-paper shadow-lift outline outline-[0.6rem] outline-cream">
                <LoopFilm {...storyFilms.after} />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-end gap-3 text-[0.6875rem] uppercase tracking-[0.22em] text-mute">
                <span className="text-ember">02</span>
                {storyFilms.after.caption}
              </figcaption>
            </figure>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-6 xl:col-span-5 xl:col-start-8">
          <p className="flex items-center gap-4 text-[0.6875rem] font-medium uppercase tracking-[0.28em] text-ember">
            <span aria-hidden className="h-px w-8 bg-ember" />
            Our story
          </p>

          <h2 id="story" className="mt-7 text-[2.5rem] font-light leading-[1.02] tracking-[-0.035em] text-ink md:text-[2.75rem] lg:text-[3.5rem]">
            Good shoes deserve
            <span className="block font-classic text-[1.12em] font-medium italic tracking-[-0.01em] text-ember">a second life.</span>
          </h2>

          <blockquote className="mt-10 border-l border-ember/60 pl-6">
            <p className="font-classic text-[1.5rem] font-medium italic leading-[1.3] text-ink md:text-[1.65rem]">
              It began with a single pair: a grail, worn twice and left in a cupboard. It deserved better.
            </p>
          </blockquote>

          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-soft">
            So do the people still looking for it. Honest descriptions, clean pairs and fair prices keep good shoes on feet, not in landfill.
          </p>

          <ol aria-label="A pair's journey" className="mt-10 flex items-center gap-3 text-[0.625rem] uppercase tracking-[0.22em] sm:gap-4 sm:text-[0.6875rem]">
            {journey.map((step, i) => (
              <li key={step} className="contents">
                {i > 0 ? <span aria-hidden className="h-px min-w-4 flex-1 bg-line-strong" /> : null}
                <span className={`whitespace-nowrap ${i === journey.length - 1 ? "text-ember" : "text-mute"}`}>{step}</span>
              </li>
            ))}
          </ol>

          <Link href="/about" className="group/story mt-12 inline-flex items-center gap-4 text-sm text-ink">
            <span className="border-b border-ink/30 pb-1 transition-colors duration-500 ease-calm group-hover/story:border-ember group-hover/story:text-ember">
              Read our story
            </span>
            <ArrowRight className="size-4 transition-transform duration-500 ease-calm group-hover/story:translate-x-1 group-hover/story:text-ember" strokeWidth={1.25} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
