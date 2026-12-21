"use client";

import { Pause, Play } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { heroFilms } from "@/lib/hero-films";

// The hero's background films: which one is showing, and whether they are playing.
// The backdrop, the play/pause control and the 01–02 indicator sit in different corners
// of the hero, so they share this state through context.

interface FilmState {
  index: number;
  paused: boolean;
  show: (i: number) => void;
  toggle: () => void;
  next: () => void;
  stop: () => void;
}

const FilmContext = createContext<FilmState | null>(null);
const useFilm = () => {
  const ctx = useContext(FilmContext);
  if (!ctx) throw new Error("Film controls must sit inside <FilmProvider>");
  return ctx;
};

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = matchMedia(reducedMotionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function FilmProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  // null until the visitor chooses; until then, films play unless they prefer reduced motion.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => matchMedia(reducedMotionQuery).matches, () => false);
  const paused = userPaused ?? reduced;

  const show = useCallback((i: number) => {
    setIndex(i);
    setUserPaused(false);
  }, []);
  const toggle = useCallback(() => setUserPaused(!paused), [paused]);
  const next = useCallback(() => setIndex((i) => (i + 1) % heroFilms.length), []);
  const stop = useCallback(() => setUserPaused(true), []);
  const value = useMemo<FilmState>(() => ({ index, paused, show, toggle, next, stop }), [index, paused, show, toggle, next, stop]);

  return <FilmContext.Provider value={value}>{children}</FilmContext.Provider>;
}

export function FilmBackdrop() {
  const { index, paused, next, stop } = useFilm();
  const wrap = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const shown = useRef(index);
  const [inView, setInView] = useState(true);

  // Pause while the hero is scrolled out of view, to spare battery and CPU.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the active film from its start when it changes; hold every other one still.
  useEffect(() => {
    const changed = shown.current !== index;
    shown.current = index;
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i !== index) return v.pause();
      if (changed) v.currentTime = 0;
      if (paused || !inView) return v.pause();
      // Autoplay can be refused (iOS Low Power Mode, data saver): fall back to the poster and a Play button.
      v.play().catch(() => stop());
    });
  }, [index, paused, inView, stop]);

  // Drive the indicator's progress line from the active film's playhead.
  useEffect(() => {
    const root = wrap.current?.closest<HTMLElement>("[data-film]");
    if (!root) return;
    let raf = 0;
    const tick = () => {
      const v = videos.current[index];
      const p = v && v.duration ? v.currentTime / v.duration : 0;
      root.style.setProperty("--film-progress", String((index + p) / heroFilms.length));
      if (!paused) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [index, paused]);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      {heroFilms.map((film, i) => (
        <video
          key={film.src}
          ref={(el) => {
            videos.current[i] = el;
          }}
          src={film.src}
          poster={film.poster}
          muted
          playsInline
          disablePictureInPicture
          loop={(heroFilms.length as number) === 1}
          preload={i === index || i === (index + 1) % heroFilms.length ? "auto" : "metadata"}
          onEnded={next}
          className={`absolute inset-0 h-full w-full object-cover saturate-[0.85] contrast-[1.06] transition-opacity duration-[1400ms] ease-calm ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}

export function FilmToggle({ className = "" }: { className?: string }) {
  const { paused, toggle } = useFilm();
  return (
    <button type="button" onClick={toggle} className={`group/film flex items-center gap-4 text-white ${className}`}>
      <span className="grid size-12 place-items-center rounded-full border-[1.5px] border-white/85 transition-colors duration-500 ease-calm group-hover/film:bg-white group-hover/film:text-ink md:size-14">
        {paused ? <Play className="ml-0.5 size-4 fill-current md:size-[1.125rem]" strokeWidth={0} /> : <Pause className="size-4 fill-current md:size-[1.125rem]" strokeWidth={0} />}
      </span>
      <span className="display-wide text-[0.8125rem] tracking-[0.04em] md:text-[0.9375rem]">{paused ? "Play film" : "Pause film"}</span>
    </button>
  );
}

export function FilmIndicator({ className = "" }: { className?: string }) {
  const { index, show } = useFilm();
  const last = heroFilms.length - 1;
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const step = (i: number) => (
    <button
      type="button"
      onClick={() => show(i)}
      aria-label={`Show film ${i + 1} of ${heroFilms.length}`}
      aria-current={index === i}
      className={`display-wide text-[0.9375rem] tracking-[0.02em] transition-colors duration-500 ${index === i ? "text-white" : "text-white/55 hover:text-white"}`}
    >
      {num(i)}
    </button>
  );
  if (last < 1) return null;
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      {step(0)}
      <span className="relative w-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
        <span className="absolute inset-0 origin-top scale-y-[var(--film-progress,0)] rounded-full bg-white" />
      </span>
      {step(last)}
    </div>
  );
}
