import type { PageCopy } from "@/content/pages";
import { config } from "@/lib/config";

export function ContentPage({ copy }: { copy: PageCopy }) {
  return (
    <article className="container-wide max-w-3xl py-14 md:py-20">
      <p className="label text-ember">{copy.eyebrow}</p>
      <h1 className="mt-3 text-5xl leading-tight md:text-6xl">{copy.title}</h1>
      <p className="mt-6 text-lg leading-relaxed text-ink-soft">{copy.intro}</p>
      <div className="mt-14 flex flex-col gap-12">
        {copy.sections.filter((s) => !s.auction || config.auctionsEnabled).map((s) => (
          <section key={s.heading} id={s.id} className="scroll-mt-28 border-t border-line pt-8">
            <h2 className="text-3xl">{s.heading}</h2>
            {s.body.map((para) => (
              <p key={para.slice(0, 32)} className="mt-4 leading-relaxed text-ink-soft">
                {para}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
