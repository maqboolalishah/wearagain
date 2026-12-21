"use client";

import { useEffect, useRef } from "react";

// A quiet looping film in a plain frame. Plays only while on screen; stays on its poster for
// visitors who prefer reduced motion.
export function LoopFilm({ src, poster, className = "" }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="metadata"
      aria-hidden
      // A slight zoom from the bottom keeps the clips' corner watermark out of frame.
      className={`absolute inset-0 h-full w-full origin-bottom scale-[1.1] object-cover ${className}`}
    />
  );
}
