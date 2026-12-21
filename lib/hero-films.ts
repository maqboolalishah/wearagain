// Background films for the home hero, played in order and looped as a sequence.
// To change them: drop a wide (16:9) .mp4 and a first-frame .jpg poster in /public/hero and list them here.
// Keep each file small (about 1–2 MB per 5 seconds, no audio track needed: they always play muted).
export const heroFilms = [
  { src: "/hero/street.mp4", poster: "/hero/street.jpg", label: "Sneakers on a busy pavement" },
  { src: "/hero/walk.mp4", poster: "/hero/walk.jpg", label: "Walking in brown leather shoes" },
] as const;
