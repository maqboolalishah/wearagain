import type { ReactNode } from "react";

type Tone = "neutral" | "ember" | "ink" | "alert";

const tones: Record<Tone, string> = {
  neutral: "border-line-strong text-ink-soft bg-cream",
  ember: "border-ember/40 text-ember bg-ember-wash",
  ink: "border-ink bg-ink text-cream",
  alert: "border-alert/30 text-alert bg-cream",
};

export function Badge({ tone = "neutral", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 text-[0.625rem] font-medium uppercase tracking-[0.18em] ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
