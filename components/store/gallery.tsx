"use client";

import { ChevronLeft, ChevronRight, Expand, Rotate3d } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/product-image";
import { Modal } from "@/components/ui/modal";
import type { ProductImage as Img } from "@/lib/types";
import { Loupe } from "./loupe";
import { SpinViewer } from "./spin-viewer";

const pad = (n: number) => String(n).padStart(2, "0");

// The product photos: a rounded stage you can swipe on touch, with a thumbnail rail beside it on desktop
// and dots under it on phones. Each photo keeps the magnifying glass and click-to-zoom; 360° when frames exist.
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

  // Follow swipes and scrolls, so the counter and thumbnails always match the photo in view.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [spin]);

  function go(i: number) {
    if (spin) setSpin(false);
    const el = track.current;
    if (!el) return;
    const next = (i + photos.length) % photos.length; // wraps round at either end
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }

  const control =
    "grid size-11 place-items-center rounded-full border border-white/70 bg-white/70 text-ink shadow-soft backdrop-blur-md transition-[color,background-color,transform] duration-300 ease-calm hover:bg-white hover:text-ember active:scale-95";

  return (
    <div className="flex min-w-0 gap-4">
      {/* Desktop thumbnail rail. */}
      {many ? (
        <div className="hidden w-[4.5rem] shrink-0 flex-col gap-3 md:flex" aria-label="Choose a photo">
          {photos.map((img, i) => {
            const on = i === index && !spin;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={on}
                className={`relative aspect-square overflow-hidden rounded-xl bg-white/50 ring-1 transition-[box-shadow,opacity] duration-300 ease-calm ${
                  on ? "opacity-100 ring-2 ring-ink ring-offset-2 ring-offset-cream" : "opacity-60 ring-ink/10 hover:opacity-100"
                }`}
              >
                <ProductImage src={img.src} alt="" sizes="72px" />
              </button>
            );
          })}
          {canSpin ? (
            <button
              type="button"
              onClick={() => setSpin(!spin)}
              aria-pressed={spin}
              className={`grid aspect-square place-items-center rounded-xl text-[0.625rem] font-medium uppercase tracking-[0.14em] ring-1 transition-colors duration-300 ease-calm ${
                spin ? "bg-ink text-cream ring-ink" : "bg-white/50 text-ink ring-ink/10 hover:text-ember"
              }`}
            >
              <span className="flex flex-col items-center gap-1">
                <Rotate3d className="size-4" strokeWidth={1.5} aria-hidden />
                360°
              </span>
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div
          className="relative aspect-square w-full overflow-hidden rounded-3xl bg-white/50 ring-1 ring-ink/5"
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
                      <ProductImage src={img.src} alt={img.alt ?? title} sizes="(min-width: 1024px) 50vw, 100vw" priority={i === 0} />
                    </button>
                  </Loupe>
                </div>
              ))}
            </div>
          )}

          {/* Top right: 360° (phones) and zoom. */}
          <div className="absolute right-4 top-4 z-20 flex gap-2">
            {canSpin ? (
              <button type="button" onClick={() => setSpin(!spin)} aria-pressed={spin} aria-label={spin ? "Show photos" : "360° view"} className={`md:hidden ${control}`}>
                <Rotate3d className="size-4" strokeWidth={1.5} />
              </button>
            ) : null}
            {!spin ? (
              <button type="button" onClick={() => setZoom(true)} aria-label="Open full-screen zoom" className={control}>
                <Expand className="size-4" strokeWidth={1.5} />
              </button>
            ) : null}
          </div>

          {/* Bottom: counter and back / next. */}
          {many && !spin ? (
            <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3">
              <p className="flex h-9 items-center gap-1.5 rounded-full border border-white/70 bg-white/70 px-3.5 text-xs tabular-nums backdrop-blur-md" aria-live="polite">
                <span className="font-medium text-ink">{pad(index + 1)}</span>
                <span className="text-mute">/ {pad(photos.length)}</span>
                <span className="sr-only">photos</span>
              </p>
              <div className="hidden gap-2 md:flex">
                <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo" className={control}>
                  <ChevronLeft className="size-4" strokeWidth={1.5} />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Next photo" className={control}>
                  <ChevronRight className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Phones: dots under the photo. */}
        {many && !spin ? (
          <div className="flex justify-center gap-1 md:hidden" aria-label="Choose a photo">
            {photos.map((img, i) => (
              <button key={img.id} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className="grid h-6 place-items-center px-1">
                <span className={`block h-1.5 rounded-full transition-all duration-500 ease-calm ${i === index ? "w-6 bg-ink" : "w-1.5 bg-ink/20"}`} />
              </button>
            ))}
          </div>
        ) : null}
      </div>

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
