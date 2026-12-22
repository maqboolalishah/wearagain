"use client";

import { useRef, useState, type ReactNode } from "react";
import { ProductImage } from "@/components/product-image";

const LENS = 200; // px, lens diameter
const ZOOM = 2;

// A magnifying glass that follows the mouse over a photo. The lens holds a second, larger copy of the
// same image, shifted so the point under the cursor sits in its centre. Mouse only: touch keeps the tap-to-zoom.
// Position is written straight to CSS variables, so moving the lens never re-renders React.
export function Loupe({ src, children }: { src: string | undefined; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false); // load the large image only once someone hovers
  const [on, setOn] = useState(false);

  function place(e: React.PointerEvent<HTMLDivElement>) {
    const el = box.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
    el.style.setProperty("--w", `${r.width}px`);
    el.style.setProperty("--h", `${r.height}px`);
  }

  return (
    <div
      ref={box}
      className="absolute inset-0"
      style={{ ["--lens" as string]: `${LENS}px`, ["--zoom" as string]: ZOOM }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || !src) return;
        place(e);
        setArmed(true);
        setOn(true);
      }}
      onPointerMove={place}
      onPointerLeave={() => setOn(false)}
    >
      {children}
      {armed ? (
        <div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 size-[var(--lens)]"
          style={{ transform: "translate3d(calc(var(--x) - var(--lens) / 2), calc(var(--y) - var(--lens) / 2), 0)" }}
        >
          <div
            className={`relative size-full overflow-hidden rounded-full shadow-[0_24px_48px_-16px_rgb(17_17_17/0.55),0_0_0_1px_rgb(17_17_17/0.08)] transition-[opacity,scale] duration-500 ease-calm ${
              on ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            {/* The magnified copy: same size as the photo, scaled from its top-left, shifted under the lens centre. */}
            <div
              className="absolute left-0 top-0 h-[var(--h)] w-[var(--w)] origin-top-left"
              style={{ transform: "translate(calc(var(--lens) / 2 - var(--x) * var(--zoom)), calc(var(--lens) / 2 - var(--y) * var(--zoom))) scale(var(--zoom))" }}
            >
              <ProductImage src={src} alt="" sizes="(min-width: 1024px) 140vw, 250vw" />
            </div>
            {/* No rim: the edge is a soft shade that darkens toward the outside, so the lens melts into the photo
                and reads as curved glass. A faint highlight sits top-left. */}
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_closest-side,transparent_60%,rgb(17_17_17/0.12)_78%,rgb(17_17_17/0.38)_93%,rgb(17_17_17/0.55)_100%)]" />
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(50%_38%_at_32%_24%,rgb(255_255_255/0.22),transparent_70%)]" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
