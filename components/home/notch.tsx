import type { CSSProperties } from "react";

// Pieces for the cream "notches" cut into the dark home panels (hero, How it works).
// They read these CSS variables from the panel: --r (corner radius) and --sh (shoulder width).

const cream = "var(--color-cream)";
// An S-curve from the panel edge into the notch; the cream side is filled.
export const shoulderTop = "M0 0C50 0 50 100 100 100L100 0Z"; // sits left of a top-right notch
export const shoulderBottom = "M0 0C50 0 50 100 100 100L0 100Z"; // sits right of a bottom-left notch

export function Shoulder({ path, className }: { path: string; className: string }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className={`absolute h-full w-[var(--sh)] ${className}`}>
      <path d={path} fill={cream} />
    </svg>
  );
}

// Cream square with a quarter circle cut out of it: rounds the panel where it meets a notch.
export function InvertedCorner({ at, className }: { at: string; className: string }) {
  const style: CSSProperties = { background: `radial-gradient(circle at ${at}, transparent calc(var(--r) - 0.5px), ${cream} var(--r))` };
  return <span aria-hidden className={`absolute h-[calc(var(--r)+1px)] w-[var(--r)] ${className}`} style={style} />;
}
