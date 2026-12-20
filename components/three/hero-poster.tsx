// Static stand-in shown instantly, and permanently on low-power devices or with reduced motion.
export function HeroPoster({ hasModel }: { hasModel: boolean }) {
  return (
    <svg viewBox="0 0 600 600" className="h-full w-full" role="img" aria-label={hasModel ? "A pair on a pedestal" : "The wearagain box"}>
      <defs>
        <radialGradient id="poster-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="poster-lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2927" />
          <stop offset="1" stopColor="#111" />
        </linearGradient>
      </defs>
      <ellipse cx="300" cy="500" rx="230" ry="46" fill="url(#poster-floor)" />
      {hasModel ? (
        <g>
          <path d="M170 430 L170 470 C170 492 430 492 430 470 L430 430 Z" fill="#e6dfd0" />
          <ellipse cx="300" cy="430" rx="130" ry="26" fill="#f7f2e8" />
        </g>
      ) : (
        <g>
          <path d="M128 284 L300 374 L300 494 L128 404 Z" fill="#e6dfd0" />
          <path d="M300 374 L472 284 L472 404 L300 494 Z" fill="#f7f2e8" />
          <path d="M120 260 L300 350 L300 374 L120 284 Z" fill="#161616" />
          <path d="M300 350 L480 260 L480 284 L300 374 Z" fill="#242322" />
          <path d="M300 170 L480 260 L300 350 L120 260 Z" fill="url(#poster-lid)" />
          <text
            transform="matrix(0.894 0.447 -0.894 0.447 300 260)"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="var(--font-inter), system-ui, sans-serif"
            fontSize="30"
            fill="#d9541e"
          >
            wearagain
          </text>
        </g>
      )}
    </svg>
  );
}
