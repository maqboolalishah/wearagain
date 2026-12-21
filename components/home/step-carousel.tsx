"use client";

import { Children, createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

// The "How it works" cards on phones: one full-width card at a time, moving on by itself after enough
// time to read it. A ring around each card's icon (StepRing) fills while that card is on show, and its
// finish moves the row on. Touching the row pauses it; swiping by hand picks up from wherever you land.
// On wider screens (where the cards sit three in a row) and for reduced motion, nothing moves on its own.

const READ_MS = 7000;
const autoQuery = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";
function subscribeAuto(onChange: () => void) {
  const mq = matchMedia(autoQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

interface CarouselState {
  active: number;
  cycle: number;
  auto: boolean;
  running: boolean;
  next: () => void;
}
const CarouselContext = createContext<CarouselState | null>(null);

// Cards are positioned against the list (it is `relative`), so offsetLeft is measured from its padding edge.
const scrollPad = (el: HTMLElement) => parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;

export function StepCarousel({ children, className, label }: { children: ReactNode; className: string; label: string }) {
  const list = useRef<HTMLOListElement>(null);
  const count = Children.count(children);
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0); // bumps to restart the loader for the same card
  const auto = useSyncExternalStore(subscribeAuto, () => matchMedia(autoQuery).matches, () => false); // phone-sized, motion allowed
  const [holding, setHolding] = useState(false); // finger on the row
  const [inView, setInView] = useState(false);
  const scrolling = useRef(false); // true while we are moving the row ourselves
  const activeRef = useRef(0);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((i: number) => {
    const el = list.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    scrolling.current = true;
    // Scroll the row only (never the page); scroll-padding keeps the card aligned with the content edge.
    el.scrollTo({ left: card.offsetLeft - scrollPad(el), behavior: "smooth" });
    setActive(i);
    setCycle((c) => c + 1);
  }, []);

  // When the reader swipes, follow the card they settle on.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let t = 0;
    const onScroll = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        if (scrolling.current) {
          scrolling.current = false;
          return;
        }
        const target = el.scrollLeft + scrollPad(el);
        let nearest = 0;
        let best = Infinity;
        [...el.children].forEach((c, i) => {
          const d = Math.abs((c as HTMLElement).offsetLeft - target);
          if (d < best) [best, nearest] = [d, i];
        });
        if (nearest !== activeRef.current) {
          setActive(nearest);
          setCycle((c) => c + 1);
        }
      }, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const running = auto && inView && !holding;
  const next = () => go((active + 1) % count);

  return (
    <CarouselContext.Provider value={{ active, cycle, auto, running, next }}>
      <ol
        ref={list}
        aria-label={label}
        className={`relative ${className}`}
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
      >
        {children}
      </ol>
      {auto ? (
        <p aria-live="polite" className="sr-only">
          Step {active + 1} of {count}
        </p>
      ) : null}
    </CarouselContext.Provider>
  );
}

// The loader: a thin ember ring drawn around a card's icon. On the active card it fills over READ_MS,
// then moves the row to the next card. Renders only the icon itself where nothing moves on its own.
export function StepRing({ index, children }: { index: number; children: ReactNode }) {
  const ctx = useContext(CarouselContext);
  const live = ctx?.auto && ctx.active === index;
  return (
    <span className="relative grid place-items-center">
      {ctx?.auto ? (
        <svg aria-hidden viewBox="0 0 56 56" className="pointer-events-none absolute -inset-[0.4rem] h-[calc(100%+0.8rem)] w-[calc(100%+0.8rem)] -rotate-90">
          <circle cx="28" cy="28" r="27" fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth="1.5" />
          <circle
            // A new key restarts the fill whenever the card changes.
            key={live ? `on-${ctx.cycle}` : "off"}
            cx="28"
            cy="28"
            r="27"
            fill="none"
            stroke="var(--color-ember)"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset="100"
            onAnimationEnd={live ? ctx.next : undefined}
            style={live ? { animation: `ring-fill ${READ_MS}ms linear forwards`, animationPlayState: ctx.running ? "running" : "paused" } : undefined}
          />
        </svg>
      ) : null}
      {children}
    </span>
  );
}
