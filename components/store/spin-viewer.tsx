"use client";

import { useRef, useState } from "react";
import { ProductImage } from "@/components/product-image";
import type { ProductImage as Img } from "@/lib/types";

// Drag (or use arrow keys) to turn the shoe through its photo sequence.
export function SpinViewer({ frames, title }: { frames: Img[]; title: string }) {
  const [frame, setFrame] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const step = (n: number) => setFrame((f) => (f + n + frames.length) % frames.length);

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`${title}, 360 degree view`}
      aria-valuemin={1}
      aria-valuemax={frames.length}
      aria-valuenow={frame + 1}
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, start: frame };
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const width = e.currentTarget.clientWidth;
        const moved = Math.round(((e.clientX - drag.current.x) / width) * frames.length * 1.5);
        setFrame((((drag.current.start - moved) % frames.length) + frames.length) % frames.length);
      }}
      onPointerUp={() => (drag.current = null)}
    >
      {frames.map((f, i) => (
        <div key={f.id} className={i === frame ? "" : "invisible"}>
          <ProductImage src={f.src} alt={i === frame ? f.alt || title : ""} sizes="(min-width: 1024px) 55vw, 100vw" />
        </div>
      ))}
      <p className="label pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2">Drag to turn</p>
    </div>
  );
}
