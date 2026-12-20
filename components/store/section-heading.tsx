import Link from "next/link";

export function SectionHeading({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
      <div>
        <p className="label text-ember">{eyebrow}</p>
        <h2 className="mt-3 text-4xl md:text-5xl">{title}</h2>
      </div>
      {href ? (
        <Link href={href} className="label shrink-0 border-b border-ink/40 pb-1 text-ink transition-colors hover:border-ember hover:text-ember">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
