"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HeroPoster } from "./hero-poster";

// The WebGL scene is loaded only in the browser, after the static poster is already on screen.
const HeroCanvas = dynamic(() => import("./hero-canvas"), { ssr: false });

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function canRender3D(): boolean {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & NavigatorHints;
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export function HeroStage({ modelUrl, logoUrl }: { modelUrl: string | null; logoUrl: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !canRender3D()) return;
    const section = el.closest("section") ?? el;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const onScroll = () => {
      const r = section.getBoundingClientRect();
      const travel = Math.max(r.height - innerHeight, innerHeight * 0.6);
      progress.current = Math.min(Math.max(-r.top / travel, 0), 1);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    // Load on the first sign of a visitor (or after a quiet moment), so WebGL never delays the first paint.
    const start = () => setEnabled(true);
    const events = ["pointermove", "pointerdown", "scroll", "keydown", "touchstart"] as const;
    events.forEach((e) => addEventListener(e, start, { once: true, passive: true }));
    const idle = setTimeout(start, 4000);
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      events.forEach((e) => removeEventListener(e, start));
      clearTimeout(idle);
    };
  }, []);

  return (
    <div ref={box} className="relative aspect-square w-full">
      <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}>
        <HeroPoster hasModel={Boolean(modelUrl)} />
      </div>
      {enabled ? (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
          <HeroCanvas active={visible} progress={progress} modelUrl={modelUrl} logoUrl={logoUrl} onReady={() => setReady(true)} />
        </div>
      ) : null}
    </div>
  );
}
