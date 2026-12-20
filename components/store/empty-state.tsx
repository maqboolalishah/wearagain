import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center border border-line bg-paper px-6 py-16 text-center md:py-24">
      <span className="mb-6 h-px w-12 bg-ember" aria-hidden />
      <p className="max-w-lg text-3xl leading-snug md:text-4xl">{title}</p>
      {children ? <div className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">{children}</div> : null}
      {action ? <div className="mt-8 flex w-full justify-center">{action}</div> : null}
    </div>
  );
}
