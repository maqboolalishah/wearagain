// Brand accent: a loose, hand-drawn underline in burnt orange, a gap, then a dot, as if the line carries on.
// Sized in em by its parent, so its proportions (about 15:1) stay the same at every screen size and the
// stroke keeps an even weight. The line draws itself on load and the dot lands after it
// (both shown finished with reduced motion).
export function Swoosh({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none block text-ember ${className}`}>
      <svg viewBox="0 0 450 30" preserveAspectRatio="none" fill="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d="M2 22 C 50 12, 115 6, 190 9 C 255 12, 290 21, 350 18 C 395 16, 425 10, 448 6"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          className="animate-swoosh-draw"
        />
      </svg>
      {/* Past the line's end with a small gap, level with where the line finishes. */}
      <span className="animate-swoosh-dot absolute -right-[0.34em] top-[-0.03em] block size-[0.15em] rounded-full bg-current" />
    </span>
  );
}
