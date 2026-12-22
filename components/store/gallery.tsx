"use client";

import { ChevronLeft, ChevronRight, Rotate3d, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/product-image";
import { glassFlat } from "@/components/ui/glass";
import { Modal } from "@/components/ui/modal";
import type { ProductImage as Img } from "@/lib/types";
import { Loupe } from "./loupe";
import { SpinViewer } from "./spin-viewer";

const pad = (n: number) => String(n).padStart(2, "0");

// The product photos as a slider: swipe on touch, back and next buttons everywhere, a counter and
// thin progress segments to jump between photos. Each photo keeps the magnifying glass and click-to-zoom.
export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const photos = images.filter((i) => !i.isSpinFrame);
  const frames = images.filter((i) => i.isSpinFrame);
  const canSpin = frames.length >= 8;
  const many = photos.length > 1;
  const [index, setIndex] = useState(0);
  const [spin, setSpin] = useState(false);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const current = photos[index] ?? photos[0];

  // Follow swipes and scrolls, so the counter always matches the photo in view.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [spin]);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    const next = (i + photos.length) % photos.length; // wraps round at either end
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }

  const control = `grid size-10 place-items-center text-ink transition-colors duration-300 ease-calm hover:border-ember hover:text-ember active:scale-95 ${glassFlat}`;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        className={`relative aspect-square w-full overflow-hidden ${glassFlat}`}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} photos`}
        onKeyDown={(e) => {
          if (spin || !many) return;
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        {spin && canSpin ? (
          <SpinViewer frames={frames} title={title} />
        ) : (
          <div ref={track} className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {photos.map((img, i) => (
              <div
                key={img.id}
                className="relative size-full shrink-0 snap-center snap-always"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${photos.length}`}
                aria-hidden={i !== index || undefined}
                inert={i !== index}
              >
                <Loupe src={img.src}>
                  <button type="button" onClick={() => setZoom(true)} className="group absolute inset-0 cursor-zoom-in" aria-label="Zoom image">
                    <ProductImage src={img.src} alt={img.alt ?? title} sizes="(min-width: 1024px) 55vw, 100vw" priority={i === 0} />
                  </button>
                </Loupe>
              </div>
            ))}
          </div>
        )}

        {/* Top: 360° toggle on the left, zoom hint on the right. */}
        {canSpin ? (
          <button
            type="button"
            onClick={() => setSpin(!spin)}
            aria-pressed={spin}
            className={`absolute left-4 top-4 z-20 flex h-9 items-center gap-2 px-3 text-[0.625rem] font-medium uppercase tracking-[0.18em] transition-colors hover:border-ember ${glassFlat}`}
          >
            <Rotate3d className="size-3.5" strokeWidth={1.25} /> {spin ? "Photos" : "360° view"}
          </button>
        ) : null}
        {!spin ? (
          <button type="button" onClick={() => setZoom(true)} aria-label="Open zoom" className={`absolute right-4 top-4 z-20 hidden md:grid ${control}`}>
            <ZoomIn className="size-4" strokeWidth={1.25} />
          </button>
        ) : null}

        {/* Bottom: the counter and back / next. */}
        {many && !spin ? (
          <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3">
            <p className={`flex h-10 items-center gap-1.5 px-3.5 text-xs tabular-nums ${glassFlat}`} aria-live="polite">
              <span className="font-medium text-ink">{pad(index + 1)}</span>
              <span className="text-mute">/ {pad(photos.length)}</span>
              <span className="sr-only">photos</span>
            </p>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo" className={control}>
                <ChevronLeft className="size-4" strokeWidth={1.25} />
              </button>
              <button type="button" onClick={() => go(index + 1)} aria-label="Next photo" className={control}>
                <ChevronRight className="size-4" strokeWidth={1.25} />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Thin segments under the photo: where you are, and a quick way to jump. */}
      {many && !spin ? (
        <div className="flex gap-1.5" aria-label="Choose a photo">
          {photos.map((img, i) => (
            <button key={img.id} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className="group flex-1 py-2">
              <span className={`block h-0.5 transition-colors duration-500 ease-calm ${i === index ? "bg-ember" : "bg-ink/15 group-hover:bg-ink/35"}`} />
            </button>
          ))}
        </div>
      ) : null}

      <Modal open={zoom} onClose={() => setZoom(false)} title={title}>
        <ZoomPane src={current?.src} alt={current?.alt ?? title} />
      </Modal>
    </div>
  );
}

// Follows the pointer to inspect details up close.
function ZoomPane({ src, alt }: { src: string | undefined; alt: string }) {
  const [origin, setOrigin] = useState("50% 50%");
  return (
    <div
      className="relative aspect-square overflow-hidden bg-paper"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <div className="absolute inset-0 scale-[2.2]" style={{ transformOrigin: origin }}>
        <ProductImage src={src} alt={alt} sizes="(min-width: 640px) 1000px, 200vw" fit="contain" />
      </div>
    </div>
  );
}
